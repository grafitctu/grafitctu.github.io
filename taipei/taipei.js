const film = document.querySelector("video");
const cover = document.querySelector(".cover");
const notice = document.querySelector("#notice");
const player = document.querySelector(".player");
function start(at) {
  notice.hidden = true;
  if (typeof at === "number") film.currentTime = at;
  film.classList.remove('poster');
  film.controls = true;
  cover.hidden = true;
  const playback = film.play();
  if (playback) playback.catch(() => {notice.hidden = false;});
}
cover.onclick = () => start(0);
document.querySelector(".primary").onclick = () => {
  start();
  if (film.requestFullscreen) film.requestFullscreen().catch(() => film.focus());
  else if (film.webkitEnterFullscreen) film.webkitEnterFullscreen();
  else film.focus();
};
film.addEventListener("error", () => {notice.hidden = false;});
for (const jump of document.querySelectorAll("[data-go]")) {
  jump.onclick = () => {
    start(Number(jump.dataset.go));
    player.scrollIntoView({block:"center"});
    film.focus({preventScroll:true});
  };
}

if (film.paused) {film.classList.add("poster");film.controls = false; cover.hidden = false;}
