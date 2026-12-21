// Resolve renderer unload warnings with an explicit native choice.
function protectWindowClose(window, dialog) {
  window.webContents.on("will-prevent-unload", event => {
    const choice = dialog.showMessageBoxSync(window, {
      type: "question", title: "LearnAI",
      message: "Close LearnAI? / LearnAI بند کریں؟",
      detail: "New login slips on this screen have not been saved. Save or print them before closing.\nاس اسکرین کی نئی لاگ اِن پرچیاں محفوظ نہیں ہوئیں۔ بند کرنے سے پہلے انہیں محفوظ یا پرنٹ کریں۔",
      buttons: ["Stay / یہیں رہیں", "Close app / ایپ بند کریں"],
      defaultId: 0, cancelId: 0, noLink: true,
    });
    // Electron uses preventDefault here to allow the unload requested by the user.
    if (choice === 1) event.preventDefault();
  });
}
module.exports = { protectWindowClose };
