const SHEET_NAME = "Script_Database";

function doPost(e) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
  var data = JSON.parse(e.postData.contents);

  // Logika untuk menghapus catatan
  if (data.method === "DELETE") {
    var values = sheet.getDataRange().getValues();
    for (var i = 1; i < values.length; i++) {
      if (values[i][0] == data.id) {
        sheet.deleteRow(i + 1);
        break;
      }
    }
    return ContentService.createTextOutput("Terhapus").setMimeType(
      ContentService.MimeType.TEXT,
    );
  }

  // Logika untuk menyimpan catatan baru
  else {
    sheet.appendRow([data.id, data.tanggal, data.title, data.link, data.text]);
    return ContentService.createTextOutput("Tersimpan").setMimeType(
      ContentService.MimeType.TEXT,
    );
  }
}

// Logika untuk mengirim data kembali ke web Anda (Membaca catatan)
function doGet(e) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
  var data = sheet.getDataRange().getValues();
  var result = [];

  // Mulai dari 1 untuk melewati judul kolom
  for (var i = 1; i < data.length; i++) {
    result.push({
      id: data[i][0],
      tanggal: data[i][1],
      title: data[i][2],
      link: data[i][3],
      text: data[i][4],
    });
  }
  // Dibalik (reverse) agar catatan terbaru muncul di paling atas
  return ContentService.createTextOutput(
    JSON.stringify(result.reverse()),
  ).setMimeType(ContentService.MimeType.JSON);
}
