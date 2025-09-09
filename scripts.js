const PINNED_CHATS_KEY = 'pinnable-chatgpt-pinned-chats'

let pinnedChats = [];
let draggedElement = null;

document.addEventListener('DOMContentLoaded', async () => {
  pinnedChats = await getPinnedChats();
  populateTable(pinnedChats);
});

async function getPinnedChats() {
  return new Promise((resolve, reject) => {
    chrome.storage.sync.get([PINNED_CHATS_KEY], function (result) {
      if (chrome.runtime.lastError) {
        return reject(chrome.runtime.lastError);
      }
      resolve(result[PINNED_CHATS_KEY] || []);
    });
  });
}

async function savePinnedChats(chats) {
  return new Promise((resolve, reject) => {
    chrome.storage.sync.set({ [PINNED_CHATS_KEY]: chats }, function () {
      if (chrome.runtime.lastError) {
        return reject(chrome.runtime.lastError);
      }
      resolve();
    });
  });
}

function populateTable(chats) {
  const table = document.getElementById('pinnedChatsTable').getElementsByTagName('tbody')[0];
  table.innerHTML = '';

  if (!chats.length) {
    let row = table.insertRow();
    let cell = row.insertCell(0);
    cell.colSpan = 3;
    cell.textContent = 'No pinned chats';
    return;
  }

  chats.forEach((chat, index) => {
    let row = table.insertRow();
    row.className = 'draggable-row';
    row.draggable = true;
    row.dataset.index = index;

    let handleCell = row.insertCell(0);
    let nameCell = row.insertCell(1);
    let urlCell = row.insertCell(2);

    handleCell.innerHTML = '<span class="drag-handle">≡</span>';
    nameCell.textContent = chat.name;
    urlCell.textContent = `https://chatgpt.com/c/${chat.id}`;

    row.addEventListener('dragstart', handleDragStart);
    row.addEventListener('dragover', handleDragOver);
    row.addEventListener('drop', handleDrop);
    row.addEventListener('dragend', handleDragEnd);
    row.addEventListener('dragenter', handleDragEnter);
    row.addEventListener('dragleave', handleDragLeave);
  });
}

function handleDragStart(e) {
  draggedElement = this;
  this.classList.add('dragging');
  e.dataTransfer.effectAllowed = 'move';
  e.dataTransfer.setData('text/html', this.outerHTML);
}

function handleDragOver(e) {
  if (e.preventDefault) {
    e.preventDefault();
  }
  e.dataTransfer.dropEffect = 'move';
  return false;
}

function handleDragEnter(e) {
  this.classList.add('drag-over');
}

function handleDragLeave(e) {
  this.classList.remove('drag-over');
}

function handleDrop(e) {
  if (e.stopPropagation) {
    e.stopPropagation();
  }

  if (draggedElement !== this) {
    const draggedIndex = parseInt(draggedElement.dataset.index);
    const targetIndex = parseInt(this.dataset.index);

    const draggedChat = pinnedChats[draggedIndex];
    pinnedChats.splice(draggedIndex, 1);
    pinnedChats.splice(targetIndex, 0, draggedChat);

    savePinnedChats(pinnedChats);
    populateTable(pinnedChats);
  }

  return false;
}

function handleDragEnd(e) {
  this.classList.remove('dragging');

  const allRows = document.querySelectorAll('.draggable-row');
  allRows.forEach(row => {
    row.classList.remove('drag-over');
  });
}
