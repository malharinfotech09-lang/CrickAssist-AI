
(() => {

  const PROFILES_KEY = "cricassist-profiles-v1";
  const ACTIVE_KEY = "cricassist-active-profile-v1";
  const PROGRESS_KEY = "cricassist-training-v1:";

  function readProfiles() {
    try {
      const data = JSON.parse(
        localStorage.getItem(PROFILES_KEY) || "[]"
      );
      return Array.isArray(data) ? data : [];
    } catch {
      return [];
    }
  }

  function saveProfiles(profiles) {
    localStorage.setItem(
      PROFILES_KEY,
      JSON.stringify(profiles)
    );
  }

  function getProgress(id) {
    try {
      return JSON.parse(
        localStorage.getItem(PROGRESS_KEY + id) || "[]"
      );
    } catch {
      return [];
    }
  }

  function login(id) {
    localStorage.setItem(ACTIVE_KEY, id);
    location.reload();
  }

  function logout() {
    localStorage.removeItem(ACTIVE_KEY);
    location.reload();
  }

  const style = document.createElement("style");

  style.textContent = `
    .learner-dialog {
      width:460px;
      max-width:calc(100vw - 32px);
      max-height:calc(100vh - 32px);
      overflow:auto;
      box-sizing:border-box;
      border:1px solid #527660;
      border-radius:22px;
      padding:30px;
      color:white;
      background:linear-gradient(145deg,#20382b,#101e17);
      font-family:inherit;
      box-shadow:0 20px 70px rgba(0,0,0,.5);
    }

    .learner-dialog::backdrop {
      background:rgba(0,0,0,.75);
      backdrop-filter:blur(7px);
    }

    .learner-dialog h1 {
      text-align:center;
      color:#86c99c;
      font-size:26px;
      margin:0 0 20px;
    }

    .learner-dialog p {
      color:#bbcfc1;
      line-height:1.7;
      font-size:13px;
    }

    .learner-dialog input,
    .learner-dialog select {
      display:block;
      box-sizing:border-box;
      width:100%;
      padding:12px;
      margin:10px 0 15px;
      border:1px solid #527660;
      border-radius:9px;
      color:white;
      background:#102018;
      font:inherit;
    }

    .learner-dialog button {
      width:100%;
      padding:12px;
      margin-bottom:10px;
      background:#86c99c;
      color:#102018;
      border:none;
      border-radius:9px;
      font-weight:bold;
      cursor:pointer;
    }

    .learner-dialog button:hover {
      background:#a7dfb8;
    }

    .learner-dialog .danger-button {
      background:#663a39;
      color:#ffffff;
    }

    .learner-dialog .secondary-button {
      background:#294537;
      color:#d6e4db;
    }

    #learner-account {
      margin:14px;
      padding:14px;
      border:1px solid #456653;
      border-radius:12px;
      background:#192d23;
      color:#ffffff;
    }

    #learner-account button {
      display:block;
      width:100%;
      margin-top:10px;
      padding:9px;
      border:1px solid #527660;
      border-radius:8px;
      color:#86c99c;
      background:transparent;
      cursor:pointer;
    }
  `;

  document.head.appendChild(style);

  function createDialog(id, title, content) {

    const dialog = document.createElement("dialog");

    dialog.id = id;
    dialog.className = "learner-dialog";

    dialog.setAttribute(
      "aria-labelledby",
      id + "-title"
    );

    dialog.innerHTML =
      '<h1 id="' + id + '-title">' + title + '</h1>' +
      content;

    document.body.appendChild(dialog);

    return dialog;

  }

  function showLogin() {

    const profiles = readProfiles();

    const dialog = createDialog(
      "learner-login",
      "CricAssist AI",
      `
        <h2>Welcome to CricAssist</h2>

        <p>Select or create your learner profile.</p>

        <div id="existing-profiles">

          <label for="profile-select">
            Existing profile
          </label>

          <select id="profile-select"></select>

          <button id="continue-profile" type="button">
            Continue
          </button>

        </div>

        <form id="create-profile">

          <label for="learner-name">
            Create a new profile
          </label>

          <input
            id="learner-name"
            type="text"
            placeholder="Enter your name"
            maxlength="40"
            autocomplete="nickname"
            required
          >

          <button type="submit">
            Create Profile
          </button>

        </form>

        <p id="profile-message" role="status"></p>

        <p style="text-align:center">
          Your profile and progress are saved
          locally on this browser.
        </p>
      `
    );

    const select = dialog.querySelector("#profile-select");
    const message = dialog.querySelector("#profile-message");

    if (!profiles.length) {
      dialog.querySelector("#existing-profiles").hidden = true;
    }

    profiles.forEach(profile => {

      const option = document.createElement("option");

      option.value = profile.id;
      option.textContent = profile.name;

      select.appendChild(option);

    });

    dialog.querySelector("#continue-profile")
      .addEventListener("click", () => {

        if (!select.value) return;

        try {
          login(select.value);
        } catch {
          message.textContent =
            "Please enable browser storage.";
        }

      });

    dialog.querySelector("#create-profile")
      .addEventListener("submit", event => {

        event.preventDefault();

        const name = dialog
          .querySelector("#learner-name")
          .value.trim();

        if (!name) return;

        const profiles = readProfiles();

        if (profiles.some(
          profile =>
            profile.name.toLowerCase() === name.toLowerCase()
        )) {

          message.textContent =
            "This profile already exists. Select it above.";

          return;

        }

        const profile = {
          id: typeof crypto.randomUUID === "function"
            ? crypto.randomUUID()
            : Date.now().toString(36) +
              Math.random().toString(36).slice(2),
          name,
          createdAt: new Date().toISOString()
        };

        try {

          profiles.push(profile);
          saveProfiles(profiles);
          login(profile.id);

        } catch {

          message.textContent =
            "Unable to save profile. Enable browser storage.";

        }

      });

    dialog.addEventListener("cancel", event => {
      event.preventDefault();
    });

    dialog.showModal();

  }

  function exportProgress(profile) {

    const data = {
      profile,
      progress: getProgress(profile.id),
      exportedAt: new Date().toISOString()
    };

    const blob = new Blob(
      [JSON.stringify(data, null, 2)],
      { type:"application/json" }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = "cricassist-progress.json";

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);

  }

  function manageProfile(profile, accountName) {

    const progress = getProgress(profile.id);

    const dialog = createDialog(
      "manage-learner",
      "My Profile",
      `
        <label for="edit-learner-name">
          Display name
        </label>

        <input
          id="edit-learner-name"
          maxlength="40"
          type="text"
        >

        <p id="completed-attempts"></p>

        <button id="save-learner">
          Save Profile
        </button>

        <button id="export-learner">
          Export Learning Progress
        </button>

        <button id="delete-learner" class="danger-button">
          Delete My Profile
        </button>

        <button id="close-learner" class="secondary-button">
          Close
        </button>

        <p id="manage-message" role="status"></p>
      `
    );

    const nameInput = dialog.querySelector(
      "#edit-learner-name"
    );

    const message = dialog.querySelector("#manage-message");

    nameInput.value = profile.name;

    dialog.querySelector("#completed-attempts").textContent =
      "Completed quiz sessions: " +
      (Array.isArray(progress) ? progress.length : 0);

    dialog.querySelector("#save-learner")
      .addEventListener("click", () => {

        const newName = nameInput.value.trim();

        if (!newName) return;

        const profiles = readProfiles();

        if (profiles.some(
          item => item.id !== profile.id &&
          item.name.toLowerCase() === newName.toLowerCase()
        )) {

          message.textContent = "This name is already in use.";
          return;

        }

        try {

          saveProfiles(profiles.map(item =>
            item.id === profile.id
              ? {...item, name:newName}
              : item
          ));

          profile.name = newName;

          accountName.textContent = "Welcome, " + newName;

          message.textContent = "Profile saved successfully.";

        } catch {

          message.textContent = "Unable to save profile.";

        }

      });

    dialog.querySelector("#export-learner")
      .addEventListener("click", () => {
        exportProgress(profile);
      });

    dialog.querySelector("#delete-learner")
      .addEventListener("click", () => {

        if (!confirm(
          "Delete this profile and its saved learning progress?"
        )) return;

        try {

          saveProfiles(
            readProfiles().filter(
              item => item.id !== profile.id
            )
          );

          localStorage.removeItem(PROGRESS_KEY + profile.id);

          logout();

        } catch {

          message.textContent = "Unable to delete profile.";

        }

      });

    dialog.querySelector("#close-learner")
      .addEventListener("click", () => dialog.close());

    dialog.addEventListener(
      "close",
      () => dialog.remove(),
      { once:true }
    );

    dialog.showModal();

  }

  function showAccount(profile) {

    const account = document.createElement("div");

    account.id = "learner-account";

    const name = document.createElement("strong");

    name.textContent = "Welcome, " + profile.name;

    const manage = document.createElement("button");

    manage.textContent = "My Profile";
    manage.type = "button";

    manage.addEventListener("click", () => {
      manageProfile(profile, name);
    });

    const exit = document.createElement("button");

    exit.textContent = "Logout / Switch Profile";
    exit.type = "button";

    exit.addEventListener("click", logout);

    account.append(name, manage, exit);

    const sidebar = document.querySelector(
      ".sidebar, #sidebar, aside"
    );

    if (sidebar) {

      sidebar.appendChild(account);

    } else {

      account.style.position = "fixed";
      account.style.top = "12px";
      account.style.right = "12px";
      account.style.zIndex = "1000";

      document.body.appendChild(account);

    }

  }

  window.addEventListener("load", () => {

    let activeId = null;

    try {
      activeId = localStorage.getItem(ACTIVE_KEY);
    } catch {}

    const profile = readProfiles().find(
      item => item.id === activeId
    );

    if (profile) {

      showAccount(profile);

    } else {

      const popup = document.getElementById(
        "developer-popup"
      );

      if (popup && popup.open) {

        popup.addEventListener(
          "close",
          showLogin,
          { once:true }
        );

      } else {

        showLogin();

      }

    }

  }, { once:true });

})();

