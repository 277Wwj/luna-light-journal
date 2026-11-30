(() => {
  const albumAssets = new URL("assets/", document.currentScript.src);
  const albums = {
    afterglow: {
      title: "Afterglow · 余温",
      photos: [
        { file: "portrait", caption: "侧脸落进一片橙色里。", alt: "橙色背景中，暖光照在卷发人物的侧脸上" },
        { file: "linen", caption: "人离开后，衣褶里还留着光。", alt: "一件浅色衬衣悬挂在日光下" },
        { file: "shadow", caption: "一层薄幕，留下人的轮廓。", alt: "半透明帘幕背后的柔和人影" }
      ]
    },
    forms: {
      title: "Quiet forms · 静物",
      photos: [
        { file: "amber", caption: "光穿过玻璃，颜色落在桌面。", alt: "琥珀色玻璃瓶与清晰的投影" },
        { file: "stairs", caption: "台阶让一道斜光转了弯。", alt: "浅色建筑楼梯上的斜光和阴影" },
        { file: "book", caption: "午后的光停在摊开的那一页。", alt: "浅色床单上摊开的一本书" }
      ]
    },
    "blue-hour": {
      title: "Last light · 日暮",
      photos: [
        { file: "street", caption: "快门慢了一拍，街道动了起来。", alt: "黄昏街道上，骑车人的轮廓带着动态模糊" },
        { file: "coast", caption: "只剩下一条横线时，天色正好。", alt: "青蓝色的海面和远处的地平线" },
        { file: "dusk", caption: "天色在屋顶上慢慢冷下来。", alt: "屋顶上方粉蓝色的暮空" }
      ]
    }
  };

  const dialog = document.getElementById("series-dialog");
  const title = document.getElementById("series-dialog-title");
  const photo = dialog.querySelector(".reader-image");
  const position = dialog.querySelector(".reader-position");
  const description = dialog.querySelector(".reader-description");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const openPose = { opacity: 1, transform: "none" };
  let currentAlbum;
  let currentIndex = 0;
  let opener;
  let dialogMotion;
  let previousPhoto;

  function canAnimate() {
    return !reducedMotion.matches && typeof dialog.animate === "function";
  }

  function thumbnailPose(bounds) {
    const panel = dialog.getBoundingClientRect();
    const x = bounds.left + bounds.width / 2 - panel.left - panel.width / 2;
    const y = bounds.top + bounds.height / 2 - panel.top - panel.height / 2;
    const scale = Math.min(.85, bounds.width / panel.width, bounds.height / panel.height);
    return { opacity: .15, transform: `translate(${x}px, ${y}px) scale(${scale})` };
  }

  function clearPhotoMotion() {
    photo.getAnimations?.().forEach(animation => animation.cancel());
    previousPhoto?.remove();
    previousPhoto = null;
  }

  function showPhoto(index) {
    const count = currentAlbum.photos.length;
    currentIndex = (index + count) % count;
    const frame = currentAlbum.photos[currentIndex];
    photo.src = new URL(frame.file + ".webp", albumAssets).href;
    photo.alt = frame.alt;
    position.textContent = (currentIndex + 1) + " / " + count;
    description.textContent = frame.caption;
  }

  function stepPhoto(step) {
    if (!dialog.open || dialog.classList.contains("is-closing")) return;
    clearPhotoMotion();
    if (canAnimate()) {
      const outgoing = photo.cloneNode();
      outgoing.className = "reader-previous";
      outgoing.alt = "";
      outgoing.setAttribute("aria-hidden", "true");
      photo.before(outgoing);
      previousPhoto = outgoing;
      const shift = step * 22;
      const timing = { duration: 230, easing: "cubic-bezier(.2,.7,.2,1)" };
      const exit = outgoing.animate([openPose, { opacity: 0, transform: `translateX(${-shift}px)` }], timing);
      exit.onfinish = () => {
        outgoing.remove();
        if (previousPhoto === outgoing) previousPhoto = null;
      };
      photo.animate([{ opacity: 0, transform: `translateX(${shift}px)` }, openPose], timing);
    }
    showPhoto(currentIndex + step);
  }

  function closeReader() {
    if (!dialog.open || dialog.classList.contains("is-closing")) return;
    if (!canAnimate()) {
      dialog.close();
      return;
    }
    const style = getComputedStyle(dialog);
    const currentPose = { opacity: style.opacity, transform: style.transform };
    dialogMotion?.cancel();
    clearPhotoMotion();
    dialog.classList.add("is-closing");
    const end = thumbnailPose(opener.querySelector("img").getBoundingClientRect());
    dialogMotion = dialog.animate([currentPose, end], {
      duration: 200, easing: "cubic-bezier(.5,0,.8,.4)", fill: "forwards"
    });
    dialogMotion.onfinish = () => dialog.close();
  }

  for (const trigger of document.querySelectorAll("[data-open-series]")) {
    trigger.addEventListener("click", () => {
      if (dialog.open) return;
      currentAlbum = albums[trigger.dataset.openSeries];
      if (!currentAlbum) return;
      opener = trigger;
      dialog.classList.remove("is-closing");
      dialogMotion?.cancel();
      const origin = trigger.querySelector("img").getBoundingClientRect();
      title.textContent = currentAlbum.title;
      const preferredPhoto = currentAlbum.photos.findIndex(frame => frame.file === trigger.dataset.photo);
      showPhoto(Math.max(0, preferredPhoto));
      dialog.showModal();
      if (canAnimate()) {
        dialogMotion = dialog.animate([thumbnailPose(origin), openPose], {
          duration: 320, easing: "cubic-bezier(.18,.8,.24,1)"
        });
      }
    });
  }
  for (const button of dialog.querySelectorAll("[data-reader-step]")) {
    button.addEventListener("click", () => stepPhoto(Number(button.dataset.readerStep)));
  }
  dialog.querySelector(".reader-close").addEventListener("click", closeReader);
  dialog.addEventListener("click", event => {
    if (event.target === dialog) closeReader();
  });
  dialog.addEventListener("cancel", event => {
    event.preventDefault();
    closeReader();
  });
  dialog.addEventListener("keydown", event => {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      stepPhoto(event.key === "ArrowLeft" ? -1 : 1);
    }
  });
  dialog.addEventListener("close", () => {
    if (dialog.open) return;
    dialogMotion?.cancel();
    clearPhotoMotion();
    dialog.classList.remove("is-closing");
    opener?.focus({ preventScroll: true });
  });
  reducedMotion.addEventListener("change", () => {
    if (!reducedMotion.matches || !dialog.open) return;
    dialogMotion?.cancel();
    clearPhotoMotion();
    if (dialog.classList.contains("is-closing")) dialog.close();
  });

  const serviceRack = document.querySelector(".service-rack");
  const serviceTabs = [...serviceRack.querySelectorAll("[role=tab]")];
  const hoverPointer = matchMedia("(any-hover: hover)");
  let selectedService = serviceRack.querySelector("[aria-selected=true]");

  function showService(activeTab) {
    for (const tab of serviceTabs) {
      const active = tab === activeTab;
      tab.setAttribute("aria-selected", String(active));
      tab.tabIndex = active ? 0 : -1;
      document.getElementById(tab.getAttribute("aria-controls")).hidden = !active;
    }
  }
  function selectService(tab) {
    selectedService = tab;
    showService(tab);
  }
  serviceRack.addEventListener("pointerleave", () => showService(selectedService));
  serviceRack.addEventListener("pointercancel", () => showService(selectedService));
  for (const [index, tab] of serviceTabs.entries()) {
    const panel = document.getElementById(tab.getAttribute("aria-controls"));
    tab.addEventListener("pointerenter", event => {
      if (event.pointerType === "mouse" && hoverPointer.matches && !document.activeElement.closest(".service-description")) {
        showService(tab);
      }
    });
    tab.addEventListener("focus", () => selectService(tab));
    panel.addEventListener("focusin", () => selectService(tab));
    tab.addEventListener("click", () => selectService(tab));
    tab.addEventListener("keydown", event => {
      const destinations = {
        ArrowLeft: (index - 1 + serviceTabs.length) % serviceTabs.length,
        ArrowRight: (index + 1) % serviceTabs.length,
        Home: 0,
        End: serviceTabs.length - 1
      };
      if (!Object.hasOwn(destinations, event.key)) return;
      event.preventDefault();
      const next = serviceTabs[destinations[event.key]];
      selectService(next);
      next.focus();
    });
  }
})();
