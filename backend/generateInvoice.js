import PDFDocument from 'pdfkit';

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
  doc.fontSize(10).font('Helvetica')
    // .text(`Furnizor:\n${factura.prestator_nume_firma}\nCUI/CIF: ${factura.prestator_cui}   R.C.: ${factura.numar_onrc_prestator || "-"}` +
    //   `\nAdresa: ${factura.adresa_prestator}\nIBAN: ${factura.iban_prestator || "-"}\nBanca: ${factura.banca_prestator || "-"}`, {
    //   continued: true
    // })
    // .moveUp()
    // .text(`\n\nClient:\n${factura.beneficiar_nume_firma}\nCUI/CIF: ${factura.beneficiar_cui}   R.C.: ${factura.numar_onrc_beneficiar || "-"}` +
    //   `\nAdresa: ${factura.adresa_beneficiar}`, { align: 'right' });

    // === HEADER INFO ===
doc.fontSize(10).font('Helvetica');

const leftInfo = `Furnizor:
${factura.prestator_nume_firma}
CUI/CIF: ${factura.prestator_cui}   R.C.: ${factura.numar_onrc_prestator || "-"}
Adresa: ${factura.adresa_prestator}
IBAN: ${factura.iban_prestator || "-"}
Banca: ${factura.banca_prestator || "-"}`;

const rightInfo = `Client:
${factura.beneficiar_nume_firma}
CUI/CIF: ${factura.beneficiar_cui}   R.C.: ${factura.numar_onrc_beneficiar || "-"}
Adresa: ${factura.adresa_beneficiar}`;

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

  // === CHITANTA ===
  if (cuChitanta) {
    doc.addPage();
    doc.fontSize(16).font('Helvetica-Bold').text("CHITANTA", { align: 'center' }).moveDown();
    doc.fontSize(12).font('Helvetica').text(
      `Am primit de la ${factura.beneficiar_nume_firma}, CUI ${factura.beneficiar_cui}, suma de ${factura.suma_totala} RON, ` +
      `reprezentand contravaloarea facturii ${factura.serie} ${factura.numar} din ${factura.data_emitere}.`
    );
    doc.moveDown(2);
    doc.text("CASIER: ____________________", { align: 'right' });
  }

  doc.end();
}