import PDFDocument from 'pdfkit';

function numarInLitere(numar) {
  const units = ["zero", "unu", "doi", "trei", "patru", "cinci", "sase", "sapte", "opt", "noua"];
  const feminineUnits = ["zero", "una", "doua", "trei", "patru", "cinci", "sase", "sapte", "opt", "noua"];
  const tens = ["", "", "douazeci", "treizeci", "patruzeci", "cincizeci", "saizeci", "saptezeci", "optzeci", "nouazeci"];
  const teens = ["zece", "unsprezece", "doisprezece", "treisprezece", "paisprezece", "cincisprezece", "saisprezece", "saptesprezece", "optsprezece", "nouasprezece"];

  numar = Math.round(numar);

  if (numar < 10) return units[numar];
  if (numar < 20) return teens[numar - 10];
  if (numar < 100) {
    const zeci = Math.floor(numar / 10);
    const unit = numar % 10;
    return tens[zeci] + (unit > 0 ? ` si ${units[unit]}` : '');
  }

  if (numar < 1000) {
    const sute = Math.floor(numar / 100);
    const rest = numar % 100;
    const suteText = sute === 1
      ? "o suta"
      : (sute === 2 ? "doua sute" : `${feminineUnits[sute]} sute`);

    return suteText + (rest > 0 ? ` ${numarInLitere(rest)}` : "");
  }

  return "o mie sau mai mult";
}

export function genereazaFacturaPDF(factura, items, cuChitanta = false, res) {
  const doc = new PDFDocument({ margin: 40 });
  let buffers = [];
  doc.on('data', buffers.push.bind(buffers));
  doc.on('end', () => {
    const pdfData = Buffer.concat(buffers);
    res.setHeader('Content-Type', 'application/pdf');
    res.send(pdfData);
  });

  const colWidths = {
    nrCrt: 40,
    denumire: 230,
    cantitate: 70,
    pret: 80,
    total: 80
  };

  const startX = 40;
  let currentY = doc.y;

  const drawTableRow = (y, row, isHeader = false) => {
    const textY = y + 9;
    doc
      .font(isHeader ? 'Helvetica-Bold' : 'Helvetica')
      .fontSize(10)
      .text(row.nrCrt, startX + 2, textY, { width: colWidths.nrCrt - 4, align: 'center' })
      .text(row.denumire, startX + colWidths.nrCrt + 2, textY, { width: colWidths.denumire - 4 })
      .text(row.cantitate, startX + colWidths.nrCrt + colWidths.denumire + 2, textY, { width: colWidths.cantitate - 4, align: 'center' })
      .text(row.pret, startX + colWidths.nrCrt + colWidths.denumire + colWidths.cantitate + 2, textY, { width: colWidths.pret - 4, align: 'right' })
      .text(row.total, startX + colWidths.nrCrt + colWidths.denumire + colWidths.cantitate + colWidths.pret + 2, textY, { width: colWidths.total - 4, align: 'right' });

    // liniile verticale
    let x = startX;
    for (let i = 0; i <= 5; i++) {
      doc.moveTo(x, y).lineTo(x, y + 30).stroke();
      if (i < 5) x += Object.values(colWidths)[i];
    }

    // linie orizontala jos
    doc.moveTo(startX, y + 30).lineTo(startX + Object.values(colWidths).reduce((a, b) => a + b), y + 30).stroke();
  };

  const drawTableHeader = () => {
    doc.moveTo(startX, currentY)
     .lineTo(startX + Object.values(colWidths).reduce((a, b) => a + b), currentY)
     .stroke();
    drawTableRow(currentY, {
      nrCrt: 'Nr. crt',
      denumire: 'Denumire produs / serviciu',
      cantitate: 'Cantitate',
      pret: 'Pret unitar',
      total: 'Valoare'
    }, true);
    currentY += 31;//20
  };


    // === HEADER INFO ===
doc.fontSize(10).font('Helvetica');

const leftInfo = `Furnizor:
${factura.prestator_nume_firma}
CUI/CIF: ${factura.prestator_cui}   R.C.: ${factura.numar_onrc_prestator || "-"}
Adresa: ${factura.judet_prestator || ""}, ${factura.localitate_prestator || ""}, ${factura.adresa_prestator || "-"}
IBAN: ${factura.iban_prestator || "-"}
Banca: ${factura.banca_prestator || "-"}`;

const rightInfo = `Client:
${factura.beneficiar_nume_firma}
CUI/CIF: ${factura.beneficiar_cui}   R.C.: ${factura.numar_onrc_beneficiar || "-"}
Adresa: ${factura.judet_beneficiar || ""}, ${factura.localitate_beneficiar || ""}, ${factura.adresa_beneficiar || "-"}`;

// scrie furnizorul și clientul paralel pe pagină
doc.text(leftInfo, startX, currentY);
doc.text(rightInfo, 330, currentY);

currentY = doc.y + 20;


  // titlul FACTURA centrat
currentY += 20;
doc.fontSize(20).font('Helvetica-Bold').text('FACTURA', startX, currentY, {
  align: 'center',
  width: 500
});

// datele facturii centrate sub titlu
currentY = doc.y + 10;
const detailsText = `Serie ${factura.serie}    Numar ${factura.numar}    Data ${factura.data_emitere}`;
doc.fontSize(10).font('Helvetica').text(detailsText, startX, currentY, {
  align: 'center',
  width: 500
});

currentY = doc.y + 20;

  // === TABLE ===
  currentY = doc.y + 20;
  drawTableHeader();

  let sumaTotala = 0;
  items.forEach((item, i) => {
    const valoare = item.cantitate * item.pret_unitar;
    sumaTotala += valoare;
    drawTableRow(currentY, {
      nrCrt: i + 1,
      denumire: item.denumire + (item.detalii ? ` - ${item.detalii}` : ''),
      cantitate: item.cantitate,
      pret: item.pret_unitar.toFixed(2),
      total: valoare.toFixed(2)
    });
    currentY += 30;//20
  });

  currentY += 30;

  // === NOTA + TOTALURI + DATE DELEGAT ===
  doc.font('Helvetica').fontSize(10).text("Factura valabila fara semnatura si stampila conform cu art. 319 alin. 29 din Legea 227/2015 privind Codul fiscal.", startX, currentY);
  // currentY = doc.y + 20;


  currentY = doc.y + 20;
doc.text(`Valoare factura: ${factura.suma_totala.toFixed(2)} RON`, startX, currentY);
doc.text(`VALOAREA TOTALA: ${factura.suma_totala.toFixed(2)} RON`, startX, doc.y + 5);
doc.text("Semnatura de primire:", 370, doc.y);
doc.text("____________________", 370, doc.y+10);



 // === CHITANTA PE ACEEASI PAGINA ===
if (cuChitanta) {
  currentY = doc.y + 80;

  // dreptunghi chitanță
  doc.rect(startX - 5, currentY - 40, 520, 290).stroke();

  // antet sus
  doc
    .font('Helvetica-Bold')
    .fontSize(10)
    .text("Unitatea", startX, currentY - 35)
    .text(`${factura.prestator_nume_firma}`, startX, currentY - 22)
    .font('Helvetica')
    .text(`CUI/CIF: ${factura.prestator_cui}   R.C.: ${factura.numar_onrc_prestator || '-'}`, startX, currentY - 10)
    .text(`Adresa: ${factura.adresa_prestator || '-'}, ${factura.cod_postal_prestator || ''}, jud. ${factura.judet_prestator || ''}`, startX, currentY + 2)
    .text(`IBAN: ${factura.iban_prestator || '-'}`, startX, currentY + 14)
    .text(`Banca: ${factura.banca_prestator || '-'}`, startX, currentY + 26);

  // serie/număr în dreapta
  doc
    .font('Helvetica-Bold')
    .text(`Seria  ${factura.serie}   Numarul ${factura.numar}`, startX + 300, currentY - 35);

  currentY += 60;

  // titlu CHITANTA
  doc
    .fontSize(14)
    .font('Helvetica-Bold')
    .text("Chitanta", startX, currentY, { align: "center", width: 500 })
    .text(`Serie ${factura.serie}   Numar ${factura.numar}`, startX, currentY + 20, { align: "center", width: 500 })
    .text(`Data ${factura.data_emitere}`, startX, currentY + 40, { align: "center", width: 500 });

  currentY += 75;

  // text principal
  doc.font('Helvetica').fontSize(11);
  doc.text(`Am primit de la  ${factura.beneficiar_nume_firma}, C.U.I./C.I.F. ${factura.beneficiar_cui}`, startX, currentY);
  currentY = doc.y + 10;
  doc.text(`Nr. Inreg in Reg.Com.: ${factura.numar_onrc_beneficiar || '-'}  Adresa: ${factura.adresa_beneficiar}, cod postal ${factura.cod_postal_beneficiar || '-'}, jud. ${factura.judet_beneficiar || '-'}`, startX, currentY);
  currentY = doc.y + 10;
  const sumaInLitere = numarInLitere(factura.suma_totala);
doc.text(`Suma de ${factura.suma_totala.toFixed(2)} de lei, adica ${sumaInLitere} lei, reprezentand contravaloarea facturii ${factura.serie} ${factura.numar} din ${factura.data_emitere}.`, startX, currentY);

  // casier
  doc.text("CASIER,", startX + 410, currentY + 40);
}

  doc.end();
}