(() => {
  const albums = {
    retail: {
      title: "折光书店 / Fold Bookshop",
      brief: "怎样让第一次来的读者找到方向，又能随时停下翻书？我把高书架留在周边，用一座钴蓝色陈列岛组织环形浏览路线。",
      photos: [
        { file: "retail-wide", caption: "低矮的陈列岛保留了入口到书架的视线。", alt: "浅橡木书架围合的书店，中央摆放钴蓝色陈列岛" },
        { file: "retail-view", caption: "沿岛台绕行，两侧书架上的书逐段进入视野。", alt: "从浏览通道望向陈列岛和侧面的木质书架" },
        { file: "retail-detail", caption: "半透明蓝板让日光穿过台沿，在浅木色上留下一层冷色。", alt: "钴蓝亚克力板与浅色橡木陈列面的材质细节" }
      ]
    },
    dining: {
      title: "炉间餐厅 / Hearth Dining",
      brief: "客人想看见烹饪，出餐的人也需要顺畅通行。方案将铜面操作台放在中央，把用餐座位排在外围，中间留出连续的服务通道。",
      photos: [
        { file: "dining-wide", caption: "中央操作台是视觉中心，从外围的餐桌也能看见备餐过程。", alt: "赤陶色墙面围合的餐厅，中央设有铜面烹饪台" },
        { file: "dining-view", caption: "双人桌沿拱廊靠墙布置，卡座与料理台之间留给出餐通行。", alt: "赤陶拱廊下的双人卡座，右侧是铜面料理台" },
        { file: "dining-detail", caption: "铜面映出暖光，旁边的抹灰墙把光线柔和地散开。", alt: "下午光线中的铜质台面与赤陶色抹灰材质" }
      ]
    },
    office: {
      title: "间序工作室 / Interval Studio",
      brief: "共用工作室里，讨论与专注工作经常同时发生。半透明玻璃把两种活动分区，同时让光线穿过隔断，延伸到内侧工位。",
      photos: [
        { file: "office-wide", caption: "共享工位聚在一起，讨论区隔着一层透光玻璃。", alt: "带共享工作台、半透明玻璃隔断和橄榄绿饰面的工作室" },
        { file: "office-view", caption: "经过隔断时能感知另一侧的人影，坐下来又有自己的视野。", alt: "工作区与半透明玻璃隔断相邻的空间" },
        { file: "office-detail", caption: "条纹玻璃柔化桌边视线，橄榄绿毡垫给拉丝金属桌面增加了触感。", alt: "条纹玻璃与拉丝金属台面相接，台面放有橄榄绿色毡垫" }
      ]
    }
  };

  const dialog = document.getElementById("series-dialog");
  const title = document.getElementById("series-dialog-title");
  const brief = dialog.querySelector(".reader-brief");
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
    photo.src = "../assets/" + frame.file + ".webp";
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
      if (brief) brief.textContent = currentAlbum.brief;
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
