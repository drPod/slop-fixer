document.addEventListener('DOMContentLoaded', () => {
  const cardCountElement = document.getElementById('card-count');
  const statusMessageElement = document.getElementById('status-message');
  const clearBoardButton = document.getElementById('clear-board');
  const columns = document.querySelectorAll('.column');
  const addCardButtons = document.querySelectorAll('.add-card-btn');

  let state = {
    columns: {
      todo: [],
      doing: [],
      done: [],
    },
  };

  const DEBOUNCE_SAVE_INTERVAL = 250;
  let saveTimeout;

  function updateCardCounts() {
    let totalCount = 0;
    columns.forEach(column => {
      const list = column.querySelector('.card-list');
      const count = list.children.length;
      totalCount += count;
      const columnCountElement = column.querySelector('.column-count');
      columnCountElement.textContent = count;
    });
    cardCountElement.textContent = `${totalCount} card${totalCount === 1 ? '' : 's'}`;
  }

  function persistState() {
    clearTimeout(saveTimeout);
    saveTimeout = setTimeout(() => {
      localStorage.setItem('kanban-state', JSON.stringify(state));
    }, DEBOUNCE_SAVE_INTERVAL);
  }

  function restoreState() {
    try {
      const savedState = localStorage.getItem('kanban-state');
      if (savedState) {
        state = JSON.parse(savedState);
      } else {
        state = {
          columns: {
            todo: [
              { id: crypto.randomUUID(), text: 'Read the README' },
              { id: crypto.randomUUID(), text: 'Open DevTools' },
              { id: crypto.randomUUID(), text: 'Find a bug' },
            ],
            doing: [
              { id: crypto.randomUUID(), text: 'Fix a bug' },
            ],
            done: [
              { id: crypto.randomUUID(), text: 'Set up the workshop' },
            ],
          },
        };
      }
    } catch (e) {
      state = {
        columns: {
          todo: [
            { id: crypto.randomUUID(), text: 'Read the README' },
            { id: crypto.randomUUID(), text: 'Open DevTools' },
            { id: crypto.randomUUID(), text: 'Find a bug' },
          ],
          doing: [
            { id: crypto.randomUUID(), text: 'Fix a bug' },
          ],
          done: [
            { id: crypto.randomUUID(), text: 'Set up the workshop' },
          ],
        },
      };
      statusMessageElement.textContent = 'Corrupt state — reset to defaults.';
      setTimeout(() => {
        statusMessageElement.textContent = 'Ready.';
      }, 2000);
    }
    renderBoard();
  }

  function renderBoard() {
    columns.forEach(column => {
      const list = column.querySelector('.card-list');
      list.innerHTML = '';
      state.columns[column.dataset.column].forEach(cardData => {
        const card = createCard(cardData.id, cardData.text);
        list.appendChild(card);
      });
    });
    updateCardCounts();
  }

  function createCard(id, text) {
    const card = document.createElement('li');
    card.className = 'card';
    card.tabIndex = 0;
    card.draggable = true;
    card.dataset.cardId = id;

    const cardText = document.createElement('span');
    cardText.className = 'card-text';
    cardText.textContent = text;
    card.appendChild(cardText);

    const cardDelete = document.createElement('button');
    cardDelete.className = 'card-delete';
    cardDelete.ariaLabel = 'Delete card';
    cardDelete.textContent = '×';
    card.appendChild(cardDelete);

    cardDelete.addEventListener('click', () => {
      deleteCard(card);
    });

    cardText.addEventListener('dblclick', () => {
      editCard(card);
    });

    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        editCard(card);
      }
    });

    return card;
  }

  function addCard(column) {
    const id = crypto.randomUUID();
    const text = 'New card';
    state.columns[column].push({ id, text });
    renderBoard();
    persistState();
    const card = document.querySelector(`[data-card-id="${id}"]`);
    editCard(card);
    statusMessageElement.textContent = 'Added card.';
    setTimeout(() => {
      statusMessageElement.textContent = 'Ready.';
    }, 2000);
  }

  function editCard(card) {
    const cardText = card.querySelector('.card-text');
    cardText.contentEditable = true;
    cardText.focus();
    const range = document.createRange();
    const sel = window.getSelection();
    range.setStart(cardText.childNodes[0], 0);
    range.setEnd(cardText.childNodes[0], cardText.childNodes[0].length);
    sel.removeAllRanges();
    sel.addRange(range);

    card.addEventListener('keydown', handleEditKeydown, { once: true });
    card.addEventListener('blur', handleEditBlur, { once: true });
  }

  function handleEditKeydown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      commitEdit(e.target.parentElement);
    } else if (e.key === 'Escape') {
      revertEdit(e.target.parentElement);
    }
  }

  function handleEditBlur(e) {
    commitEdit(e.target.parentElement);
  }

  function commitEdit(card) {
    const cardText = card.querySelector('.card-text');
    cardText.contentEditable = false;
    const text = cardText.textContent.trim();
    if (text === '') {
      deleteCard(card);
    } else {
      const id = card.dataset.cardId;
      const column = card.parentElement.parentElement.dataset.column;
      const cardIndex = state.columns[column].findIndex(c => c.id === id);
      state.columns[column][cardIndex].text = text;
      renderBoard();
      persistState();
      statusMessageElement.textContent = 'Card updated.';
      setTimeout(() => {
        statusMessageElement.textContent = 'Ready.';
      }, 2000);
    }
  }

  function revertEdit(card) {
    const cardText = card.querySelector('.card-text');
    cardText.contentEditable = false;
    renderBoard();
    card.focus();
  }

  function deleteCard(card) {
    const id = card.dataset.cardId;
    const column = card.parentElement.parentElement.dataset.column;
    state.columns[column] = state.columns[column].filter(c => c.id !== id);
    renderBoard();
    persistState();
    statusMessageElement.textContent = 'Card deleted.';
    setTimeout(() => {
      statusMessageElement.textContent = 'Ready.';
    }, 2000);
  }

  function clearBoard() {
    if (confirm('Clear the entire board? This cannot be undone.')) {
      state.columns = {
        todo: [],
        doing: [],
        done: [],
      };
      renderBoard();
      persistState();
      statusMessageElement.textContent = 'Board cleared.';
      setTimeout(() => {
        statusMessageElement.textContent = 'Ready.';
      }, 2000);
    }
  }

  addCardButtons.forEach(button => {
    button.addEventListener('click', () => {
      addCard(button.dataset.addFor);
    });
  });

  clearBoardButton.addEventListener('click', clearBoard);

  columns.forEach(column => {
    const cardList = column.querySelector('.card-list');
    cardList.addEventListener('dragstart', (e) => {
      if (e.target.classList.contains('card')) {
        e.dataTransfer.setData('text/plain', e.target.dataset.cardId);
        e.dataTransfer.effectAllowed = 'move';
      }
    });

    cardList.addEventListener('dragover', (e) => {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';

      const card = e.target.closest('.card');
      if (card) {
        const rect = card.getBoundingClientRect();
        const dropBefore = e.clientY - rect.top < rect.height / 2;
        card.dataset.dropBefore = dropBefore;
        card.dataset.dropAfter = !dropBefore;
      } else {
        cardList.dataset.dropTarget = true;
      }
    });

    cardList.addEventListener('dragleave', (e) => {
      e.target.closest('.card').dataset.dropBefore = false;
      e.target.closest('.card').dataset.dropAfter = false;
      cardList.dataset.dropTarget = false;
    });

    cardList.addEventListener('drop', (e) => {
      e.preventDefault();
      const cardId = e.dataTransfer.getData('text/plain');
      const card = document.querySelector(`[data-card-id="${cardId}"]`);
      const target = e.target.closest('.card');

      if (target) {
        const rect = target.getBoundingClientRect();
        const dropBefore = e.clientY - rect.top < rect.height / 2;
        cardList.insertBefore(card, dropBefore ? target : target.nextSibling);
      } else {
        cardList.appendChild(card);
      }

      const fromColumn = card.parentElement.parentElement.dataset.column;
      const toColumn = cardList.parentElement.dataset.column;
      const cardIndex = state.columns[fromColumn].findIndex(c => c.id === cardId);
      const cardData = state.columns[fromColumn][cardIndex];
      state.columns[fromColumn].splice(cardIndex, 1);
      state.columns[toColumn].push(cardData);

      updateCardCounts();
      persistState();
      statusMessageElement.textContent = 'Card moved.';
      setTimeout(() => {
        statusMessageElement.textContent = 'Ready.';
      }, 2000);

      cleanDropHighlights();
    });

    cardList.addEventListener('dragend', (e) => {
      cleanDropHighlights();
    });
  });

  function cleanDropHighlights() {
    const cards = document.querySelectorAll('.card');
    cards.forEach(card => {
      card.dataset.dropBefore = false;
      card.dataset.dropAfter = false;
    });
    const cardLists = document.querySelectorAll('.card-list');
    cardLists.forEach(list => {
      list.dataset.dropTarget = false;
    });
  }

  restoreState();

  document.addEventListener('keydown', (e) => {
    const focusedCard = document.activeElement;
    if (!focusedCard.classList.contains('card')) return;

    const column = focusedCard.parentElement.parentElement;
    const columnIndex = Array.from(columns).indexOf(column);
    const cardIndex = Array.from(column.querySelector('.card-list').children).indexOf(focusedCard);
    const cardsInColumn = column.querySelector('.card-list').children;

    if (e.key === 'ArrowUp') {
      e.preventDefault();
      const prevCard = cardsInColumn[cardIndex - 1] || cardsInColumn[cardsInColumn.length - 1];
      prevCard.focus();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      const nextCard = cardsInColumn[cardIndex + 1] || cardsInColumn[0];
      nextCard.focus();
    } else if (e.key === 'ArrowLeft' && columnIndex > 0) {
      e.preventDefault();
      const targetColumn = columns[columnIndex - 1];
      const targetCardList = targetColumn.querySelector('.card-list');
      const targetCard = targetCardList.children[Math.min(cardIndex, targetCardList.children.length - 1)];
      targetCard.focus();
    } else if (e.key === 'ArrowRight' && columnIndex < columns.length - 1) {
      e.preventDefault();
      const targetColumn = columns[columnIndex + 1];
      const targetCardList = targetColumn.querySelector('.card-list');
      const targetCard = targetCardList.children[Math.min(cardIndex, targetCardList.children.length - 1)];
      targetCard.focus();
    } else if (e.key === 'Enter') {
      e.preventDefault();
      editCard(focusedCard);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      revertEdit(focusedCard);
    } else if (e.key === 'Backspace' || e.key === 'Delete') {
      e.preventDefault();
      deleteCard(focusedCard);
    } else if ((e.key === 'ArrowUp' || e.key === 'ArrowDown') && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      const targetIndex = cardIndex + (e.key === 'ArrowUp' ? -1 : 1);
      if (targetIndex >= 0 && targetIndex < cardsInColumn.length) {
        const targetCard = cardsInColumn[targetIndex];
        const cardData = state.columns[column.dataset.column].splice(cardIndex, 1)[0];
        state.columns[column.dataset.column].splice(targetIndex, 0, cardData);
        renderBoard();
        persistState();
        targetCard.focus();
      }
    } else if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      const targetColumnIndex = columnIndex + (e.key === 'ArrowLeft' ? -1 : 1);
      if (targetColumnIndex >= 0 && targetColumnIndex < columns.length) {
        const targetColumn = columns[targetColumnIndex];
        const cardData = state.columns[column.dataset.column].splice(cardIndex, 1)[0];
        state.columns[targetColumn.dataset.column].push(cardData);
        renderBoard();
        persistState();
        const targetCardList = targetColumn.querySelector('.card-list');
        const targetCard = targetCardList.children[Math.min(cardIndex, targetCardList.children.length - 1)];
        targetCard.focus();
      }
    }
  });
});
