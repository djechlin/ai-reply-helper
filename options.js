function saveOptions(e) {
  e.preventDefault();

  const storageAPI = typeof browser !== 'undefined' ? browser : chrome;
  storageAPI.storage.sync.set({
    apiKey: document.querySelector("#api-key").value,
    model: document.querySelector("#model").value
  }).then(() => {
    alert('Saved successfully!');
  }).catch((error) => {
    alert(`Failed to save: ${error}`);
  });
}

function restoreOptions() {
  function setCurrentChoices(result) {
    document.querySelector("#api-key").value = result.apiKey || "";
    document.querySelector("#model").value = result.model || "claude-3-sonnet-20240229";
  }

  function onError(error) {
    console.log(`Error loading settings: ${error}`);
  }

  const storageAPI = typeof browser !== 'undefined' ? browser : chrome;
  let getting = storageAPI.storage.sync.get(["apiKey", "model"]);
  getting.then(setCurrentChoices, onError);
}

document.addEventListener("DOMContentLoaded", restoreOptions);
document.querySelector("form").addEventListener("submit", saveOptions);