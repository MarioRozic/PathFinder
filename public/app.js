const API_BASE = 'http://localhost:3000/api';

let currentMap = null;
let currentResult = null;
let isAnimating = false;

document.addEventListener('DOMContentLoaded', async () => {
  await loadMaps();
  setupEventListeners();
  setupCustomMapEditor();
});

async function loadMaps() {
  try {
    const response = await fetch(`${API_BASE}/maps`);
    const maps = await response.json();

    const select = document.getElementById('mapSelect');
    maps.forEach((map) => {
      const option = document.createElement('option');
      option.value = map.id;
      option.textContent = `${map.id}. ${map.name} ${map.isValid ? '✓' : '✗'}`;
      select.appendChild(option);
    });

    select.addEventListener('change', async (e) => {
      const mapId = e.target.value;
      if (mapId) {
        await loadMap(mapId);
      }
    });
  } catch (error) {
    console.error('Error loading maps:', error);
    updateStatus('Error loading maps', 'error');
  }
}

async function loadMap(mapId) {
  try {
    const response = await fetch(`${API_BASE}/maps/${mapId}`);
    const mapData = await response.json();
    currentMap = mapData;

    renderMap(mapData.map);
    document.getElementById('playBtn').disabled = false;
    document.getElementById('resetBtn').disabled = false;
    document.getElementById('copyMapBtn').disabled = false;

    try {
      const processResponse = await fetch(`${API_BASE}/process`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ map: mapData.map }),
      });

      const result = await processResponse.json();
      if (result.success) {
        currentResult = result;
        updateStatus(
          'Map loaded successfully - Ready to follow path!',
          'success'
        );
        updateLettersDisplay(result.letters || '');
      } else {
        currentResult = null;
        updateStatus(`Error: ${result.error}`, 'error');
        updateLettersDisplay('');
      }
    } catch (error) {
      currentResult = null;
      updateStatus('Map is invalid', 'error');
      updateLettersDisplay('');
    }
  } catch (error) {
    console.error('Error loading map:', error);
    updateStatus('Error loading map', 'error');
  }
}

function renderMap(map) {
  const grid = document.getElementById('mapGrid');
  grid.innerHTML = '';

  const cellMap = new Map();

  map.forEach((row, rowIdx) => {
    const rowDiv = document.createElement('div');
    rowDiv.className = 'map-row';

    row.forEach((char, colIdx) => {
      const cell = document.createElement('span');
      cell.className = 'map-cell';
      cell.textContent = char || ' ';
      cell.dataset.row = rowIdx;
      cell.dataset.col = colIdx;

      if (char === '@') {
        cell.classList.add('start');
      } else if (char === 'x') {
        cell.classList.add('end');
      } else if (/[A-Z]/.test(char)) {
        cell.classList.add('letter');
      } else if (char === '|' || char === '-' || char === '+') {
        cell.classList.add('path');
      }

      rowDiv.appendChild(cell);
      cellMap.set(`${rowIdx},${colIdx}`, cell);
    });

    grid.appendChild(rowDiv);
  });

  grid.cellMap = cellMap;
}

function setupEventListeners() {
  document.getElementById('playBtn').addEventListener('click', () => {
    if (currentResult && !isAnimating) {
      followPath();
    }
  });

  document.getElementById('resetBtn').addEventListener('click', () => {
    resetPath();
  });

  document.getElementById('copyMapBtn').addEventListener('click', () => {
    copyMapToCustomTab();
  });

  // Tab switching
  document.getElementById('viewTab').addEventListener('click', () => {
    switchTab('view');
  });

  document.getElementById('createTab').addEventListener('click', () => {
    switchTab('create');
  });
}

function switchTab(tab) {
  const viewPanel = document.getElementById('viewPanel');
  const createPanel = document.getElementById('createPanel');
  const viewTab = document.getElementById('viewTab');
  const createTab = document.getElementById('createTab');

  if (tab === 'view') {
    viewPanel.classList.add('active');
    createPanel.classList.remove('active');
    viewTab.classList.add('active');
    createTab.classList.remove('active');
  } else {
    viewPanel.classList.remove('active');
    createPanel.classList.add('active');
    viewTab.classList.remove('active');
    createTab.classList.add('active');
  }
}

async function followPath() {
  if (!currentResult || !currentMap) return;

  isAnimating = true;
  document.getElementById('playBtn').disabled = true;

  const path = currentResult.path;
  const grid = document.getElementById('mapGrid');
  const cellMap = grid.cellMap;
  const map = currentMap.map;

  // Clear previous states
  cellMap.forEach((cell) => {
    cell.classList.remove('visited', 'current');
  });

  // Reset letters display to empty for animation
  updateLettersDisplay('');
  let collectedLetters = '';

  // Find start position
  let startRow = -1;
  let startCol = -1;
  map.forEach((row, r) => {
    row.forEach((char, c) => {
      if (char === '@') {
        startRow = r;
        startCol = c;
      }
    });
  });

  // Build position sequence
  const positions = followPathOnMap(startRow, startCol, map);

  if (positions.length === 0) {
    updateStatus('Error: Could not follow path', 'error');
    isAnimating = false;
    document.getElementById('playBtn').disabled = false;
    return;
  }

  updateStatus('Following path...', 'processing');

  // Animate through positions
  for (let i = 0; i < positions.length; i++) {
    const pos = positions[i];
    const cell = cellMap.get(`${pos.row},${pos.col}`);

    if (cell) {
      // Check if current cell is a letter
      const cellChar = map[pos.row][pos.col];
      if (/[A-Z]/.test(cellChar)) {
        collectedLetters += cellChar;
        updateLettersDisplay(collectedLetters);
      }

      // Mark as current
      cell.classList.add('current');

      // Mark as visited after a delay
      setTimeout(() => {
        cell.classList.remove('current');
        cell.classList.add('visited');
      }, 150);
    }

    await sleep(100);
  }

  // Finalize
  setTimeout(() => {
    updateStatus(
      `Path followed successfully! Collected letters: ${collectedLetters || '(none)'}`,
      'success'
    );
    isAnimating = false;
    document.getElementById('playBtn').disabled = false;
  }, 200);
}

function followPathOnMap(startRow, startCol, map) {
  const positions = [];
  let currentRow = startRow;
  let currentCol = startCol;
  let direction = null;

  function getChar(row, col) {
    if (
      row < 0 ||
      row >= map.length ||
      col < 0 ||
      col >= (map[row]?.length || 0)
    ) {
      return '';
    }
    return map[row][col] || ' ';
  }

  function isValidChar(char, dir) {
    if (!char || char === ' ') return false;
    const isVertical = dir === 'up' || dir === 'down';
    const isHorizontal = dir === 'left' || dir === 'right';

    if (isVertical) {
      return char === '|' || char === '+' || char === 'x' || /[A-Z]/.test(char);
    }
    if (isHorizontal) {
      return char === '-' || char === '+' || char === 'x' || /[A-Z]/.test(char);
    }
    return false;
  }

  const dirs = [
    { name: 'down', row: 1, col: 0 },
    { name: 'up', row: -1, col: 0 },
    { name: 'right', row: 0, col: 1 },
    { name: 'left', row: 0, col: -1 },
  ];

  for (const dir of dirs) {
    const nextRow = startRow + dir.row;
    const nextCol = startCol + dir.col;
    const char = getChar(nextRow, nextCol);
    if (isValidChar(char, dir.name)) {
      direction = dir.name;
      break;
    }
  }

  if (!direction) {
    return positions;
  }

  positions.push({ row: currentRow, col: currentCol });

  while (true) {
    let nextRow = currentRow;
    let nextCol = currentCol;

    if (direction === 'up') nextRow--;
    else if (direction === 'down') nextRow++;
    else if (direction === 'left') nextCol--;
    else if (direction === 'right') nextCol++;

    const nextChar = getChar(nextRow, nextCol);

    if (nextChar === 'x') {
      currentRow = nextRow;
      currentCol = nextCol;
      positions.push({ row: currentRow, col: currentCol });
      break;
    }

    // Check if we're at an intersection (| crossing - or - crossing |)
    const currentChar = getChar(currentRow, currentCol);
    const isIntersection =
      (currentChar === '|' || currentChar === '-') &&
      (nextChar === '|' || nextChar === '-' || nextChar === '+');

    if (
      !nextChar ||
      nextChar === ' ' ||
      (!isValidChar(nextChar, direction) && !isIntersection)
    ) {
      if (currentChar === '+' || /[A-Z]/.test(currentChar)) {
        const opposite = {
          up: 'down',
          down: 'up',
          left: 'right',
          right: 'left',
        };

        let found = false;
        for (const dir of dirs) {
          if (dir.name === opposite[direction]) continue;

          const testRow = currentRow + dir.row;
          const testCol = currentCol + dir.col;
          const testChar = getChar(testRow, testCol);

          if (isValidChar(testChar, dir.name)) {
            direction = dir.name;
            currentRow = testRow;
            currentCol = testCol;
            positions.push({ row: currentRow, col: currentCol });
            found = true;
            break;
          }
        }

        if (!found) {
          break;
        }
      } else {
        break;
      }
    } else {
      currentRow = nextRow;
      currentCol = nextCol;
      positions.push({ row: currentRow, col: currentCol });

      // Handle turns and intersections at +, |, or -
      if (nextChar === '+' || nextChar === '|' || nextChar === '-') {
        const straightRow =
          currentRow + (direction === 'up' ? -1 : direction === 'down' ? 1 : 0);
        const straightCol =
          currentCol +
          (direction === 'left' ? -1 : direction === 'right' ? 1 : 0);
        const straightChar = getChar(straightRow, straightCol);

        // For | and -, allow continuing through intersections
        const canContinueThroughIntersection =
          (nextChar === '|' || nextChar === '-') &&
          straightChar &&
          straightChar !== ' ' &&
          (isValidChar(straightChar, direction) ||
            straightChar === '-' ||
            straightChar === '|' ||
            straightChar === '+');

        if (
          !isValidChar(straightChar, direction) &&
          !canContinueThroughIntersection
        ) {
          const opposite = {
            up: 'down',
            down: 'up',
            left: 'right',
            right: 'left',
          };

          for (const dir of dirs) {
            if (dir.name === opposite[direction]) continue;

            const testRow = currentRow + dir.row;
            const testCol = currentCol + dir.col;
            const testChar = getChar(testRow, testCol);

            if (isValidChar(testChar, dir.name)) {
              direction = dir.name;
              break;
            }
          }
        }
      } else if (/[A-Z]/.test(nextChar)) {
        const nextNextRow =
          currentRow + (direction === 'up' ? -1 : direction === 'down' ? 1 : 0);
        const nextNextCol =
          currentCol +
          (direction === 'left' ? -1 : direction === 'right' ? 1 : 0);
        const nextNextChar = getChar(nextNextRow, nextNextCol);

        if (!isValidChar(nextNextChar, direction)) {
          const opposite = {
            up: 'down',
            down: 'up',
            left: 'right',
            right: 'left',
          };

          for (const dir of dirs) {
            if (dir.name === opposite[direction]) continue;

            const testRow = currentRow + dir.row;
            const testCol = currentCol + dir.col;
            const testChar = getChar(testRow, testCol);

            if (isValidChar(testChar, dir.name)) {
              direction = dir.name;
              break;
            }
          }
        }
      }
    }
  }

  return positions;
}

function resetPath() {
  isAnimating = false;
  document.getElementById('playBtn').disabled = false;

  const grid = document.getElementById('mapGrid');
  if (grid.cellMap) {
    grid.cellMap.forEach((cell) => {
      cell.classList.remove('visited', 'current');
    });
  }

  // Restore original letters from result
  if (currentResult && currentResult.letters) {
    updateLettersDisplay(currentResult.letters);
  } else {
    updateLettersDisplay('');
  }

  updateStatus('Ready', '');
}

function updateStatus(message, type) {
  const statusDisplay = document.getElementById('statusDisplay');
  if (statusDisplay) {
    statusDisplay.textContent = message;
    statusDisplay.className = `status-display ${type}`;
  }
}

function updateLettersDisplay(letters) {
  const lettersCollected = document.getElementById('lettersCollected');
  if (lettersCollected) {
    if (!letters || letters.length === 0) {
      lettersCollected.textContent = '-';
      lettersCollected.classList.add('empty');
    } else {
      lettersCollected.textContent = letters;
      lettersCollected.classList.remove('empty');
    }
  }
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Custom map editor functions
function setupCustomMapEditor() {
  document
    .getElementById('loadCustomBtn')
    .addEventListener('click', async () => {
      await loadCustomMap();
    });

  document.getElementById('clearCustomBtn').addEventListener('click', () => {
    document.getElementById('customMapInput').value = '';
    document.getElementById('customMapPreview').innerHTML = '';
    updateCustomMapStatus("Enter map above and click 'Load & Test Map'", '');
  });

  document.getElementById('exampleCustomBtn').addEventListener('click', () => {
    const exampleMap = `  @---A---+
          |
  x-B-+   C
      |   |
      +---+`;
    document.getElementById('customMapInput').value = exampleMap;
  });
}

async function loadCustomMap() {
  const mapText = document.getElementById('customMapInput').value;
  const trimmedMapText = mapText.trimEnd();

  if (!trimmedMapText) {
    updateCustomMapStatus('Please enter a map', 'error');
    return;
  }

  const lines = trimmedMapText.split('\n');

  while (lines.length > 0 && lines[lines.length - 1].trim() === '') {
    lines.pop();
  }

  if (lines.length === 0) {
    updateCustomMapStatus('Map is empty', 'error');
    return;
  }

  const map = lines.map((line) => line.split(''));

  renderCustomMapPreview(map);
  updateCustomMapStatus('Testing map...', 'processing');

  try {
    const requestBody = { map: map };

    const processResponse = await fetch(`${API_BASE}/process`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(requestBody),
    });

    let result;
    try {
      result = await processResponse.json();
    } catch (parseError) {
      updateCustomMapStatus(
        `✗ Server error: Could not parse response. Is the server running?`,
        'error'
      );
      console.error(
        'JSON parse error:',
        parseError,
        'Status:',
        processResponse.status
      );
      return;
    }

    if (!result.success) {
      const errorMessage =
        result.error || `Unknown error (HTTP ${processResponse.status})`;
      updateCustomMapStatus(`✗ Invalid map: ${errorMessage}`, 'error');
      console.error('Map validation failed:', result);
      return;
    }

    updateCustomMapStatus(
      `✓ Map is valid! Path: ${result.path}, Letters: ${result.letters || '(none)'}`,
      'success'
    );

    currentMap = { map: map, id: 'custom', name: 'Custom Map' };
    currentResult = result;

    switchTab('view');
    renderMap(map);
    document.getElementById('playBtn').disabled = false;
    document.getElementById('resetBtn').disabled = false;
    updateStatus(
      'Custom map loaded successfully - Ready to follow path!',
      'success'
    );
    updateLettersDisplay(result.letters || '');
  } catch (error) {
    console.error('Error processing custom map:', error);
    updateCustomMapStatus(
      `✗ Network error: ${error.message}. Is the server running?`,
      'error'
    );
  }
}

function renderCustomMapPreview(map) {
  const preview = document.getElementById('customMapPreview');
  preview.innerHTML = '';

  const cellMap = new Map();

  map.forEach((row, rowIdx) => {
    const rowDiv = document.createElement('div');
    rowDiv.className = 'map-row';

    row.forEach((char, colIdx) => {
      const cell = document.createElement('span');
      cell.className = 'map-cell';
      cell.textContent = char || ' ';

      if (char === '@') {
        cell.classList.add('start');
      } else if (char === 'x') {
        cell.classList.add('end');
      } else if (/[A-Z]/.test(char)) {
        cell.classList.add('letter');
      } else if (char === '|' || char === '-' || char === '+') {
        cell.classList.add('path');
      }

      rowDiv.appendChild(cell);
      cellMap.set(`${rowIdx},${colIdx}`, cell);
    });

    preview.appendChild(rowDiv);
  });

  preview.cellMap = cellMap;
}

function updateCustomMapStatus(message, type) {
  const statusDisplay = document.getElementById('customMapStatus');
  if (statusDisplay) {
    statusDisplay.textContent = message;
    statusDisplay.className = `status-display ${type}`;
  }
}

function copyMapToCustomTab() {
  if (!currentMap || !currentMap.map) {
    updateStatus('No map loaded to copy', 'error');
    return;
  }

  // Convert map array to text format
  const mapText = currentMap.map.map((row) => row.join('')).join('\n');

  // Copy to clipboard
  navigator.clipboard
    .writeText(mapText)
    .then(() => {
      // Switch to custom tab
      switchTab('create');

      // Paste into textarea
      const textarea = document.getElementById('customMapInput');
      textarea.value = mapText;

      // Show success message
      updateCustomMapStatus('Map copied! You can now edit it.', 'success');

      // Optionally auto-render preview
      renderCustomMapPreview(currentMap.map);
    })
    .catch((err) => {
      console.error('Failed to copy map:', err);
      updateStatus('Failed to copy map to clipboard', 'error');
    });
}
