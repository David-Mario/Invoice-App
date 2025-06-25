import easyinvoice from 'easyinvoice';

export async function genereazaFacturaPDF(factura, items, cuChitanta = false, res) {
  const data = {
    currency: "RON",
    taxNotation: "VAT",
    marginTop: 25,
    marginRight: 25,
    marginLeft: 25,
    marginBottom: 25,
    sender: {
      company: factura.prestator_nume_firma,
      address: factura.adresa_completa_prestator || factura.adresa_prestator,
      zip: factura.cod_postal_prestator || "",
      city: factura.localitate_prestator || "",
      country: factura.tara_prestator || "",
      custom1: `CUI: ${factura.prestator_cui}`,
      custom2: `R.C.: ${factura.numar_onrc_prestator || "-"}`,
      custom3: `IBAN: ${factura.iban_prestator || "-"}, Banca: ${factura.banca_prestator || "-"}`
    },
    client: {
      company: factura.beneficiar_nume_firma,
      address: factura.adresa_completa_beneficiar || factura.adresa_beneficiar,
      zip: factura.cod_postal_beneficiar || "",
      city: factura.localitate_beneficiar || "",
      country: "România",
      custom1: `CUI: ${factura.beneficiar_cui}`,
      custom2: `R.C.: ${factura.numar_onrc_beneficiar || "-"}`
    },
    invoiceNumber: `${factura.serie} ${factura.numar}`,
    invoiceDate: factura.data_emitere,
    products: items.map((item) => ({
      quantity: item.cantitate,
      description: `${item.denumire} - ${item.detalii}`,
      price: item.pret_unitar
    })),
    bottomNotice: [
      "Factura valabilă fără semnătură și ștampilă conform cu art. 319 alin. 29 din Legea 227/2015.",
      factura.modalitate_plata === 'numerar'
        ? `CHITANȚĂ: Am primit suma de ${factura.suma_totala} lei de la ${factura.beneficiar_nume_firma}, cu titlul de plată pentru factura ${factura.serie} ${factura.numar} din ${factura.data_emitere}.`
        : null
    ].filter(Boolean).join('\n')
  };

  try {
    const result = await easyinvoice.createInvoice(data);
    const pdf = Buffer.from(result.pdf, 'base64');
    res.setHeader('Content-Type', 'application/pdf');
    res.send(pdf);
  } catch (err) {
    console.error("Eroare generare PDF:", err);
    res.status(500).send("Eroare la generarea facturii PDF.");
  }
}