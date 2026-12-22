(function () {
  var frame = document.querySelector(".hannah-film");
  var video = frame.querySelector("video");
  var sound = frame.querySelector("button");
  var started = false;
  function preview() {
    if (started || document.hidden) return;
    video.muted = true;
    video.loop = true;
    if (!video.src) video.src = "assets/video/hannah-intro-v2.mp4";
    video.play().catch(function () { /* The sound button also starts playback. */ });
  }
  var observer = new IntersectionObserver(function (entries) {
    if (started) return;
    if (entries[0].isIntersecting) preview();
    else video.pause();
  });
  observer.observe(frame);
  document.addEventListener("visibilitychange", function () {
    if (!document.hidden && frame.getBoundingClientRect().bottom > 0 &&
        frame.getBoundingClientRect().top < innerHeight) preview();
  });
  sound.addEventListener("click", function () {
    started = true;
    observer.disconnect();
    if (!video.src) video.src = "assets/video/hannah-intro-v2.mp4";
    video.loop = false;
    video.muted = false;
    video.currentTime = 0;
    video.controls = true;
    sound.hidden = true;
    video.play().catch(function () { sound.hidden = false; });
  });
})();
