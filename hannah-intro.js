(function () {
  var dialog = document.getElementById("hannahIntro");
  var player = dialog.querySelector("video");
  document.querySelector(".hannah-note").addEventListener("click", function () {
    if (!dialog.showModal) { location.href = player.src; return; }
    dialog.showModal();
    player.play().catch(function () { /* Native controls remain available. */ });
  });
  dialog.addEventListener("click", function (event) {
    if (event.target !== player) dialog.close();
  });
  dialog.addEventListener("close", function () { player.pause(); });
  player.addEventListener("ended", function () { dialog.close(); });
})();
