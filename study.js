const STORAGE_KEY = "anki-note-questions-v1";

const input = document.getElementById("questionInput");
const saveButton = document.getElementById("saveQuestion");
const notesList = document.getElementById("notesList");
const noteCount = document.getElementById("noteCount");
const searchInput = document.getElementById("searchInput");

// 保存データを読み込む
let questions = [];

try {
  questions = JSON.parse(
    localStorage.getItem(STORAGE_KEY) || "[]"
  );
} catch {
  questions = [];
}

// データを保存する
function saveData() {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(questions)
  );
}

// 問題を登録する
saveButton.addEventListener("click", () => {
  const text = input.value.trim();

  if (!text) {
    alert("文章を入力してください！");
    return;
  }

  questions.unshift({
    id: Date.now() + Math.random(),
    text: text
  });

  saveData();
  input.value = "";
  renderQuestions();
});

// 文章を表示する
function renderMaskedText(text, container) {
  const regex = /\*([^*\n]+)\*/g;

  let lastIndex = 0;
  let match;

  while ((match = regex.exec(text)) !== null) {
    container.appendChild(
      document.createTextNode(
        text.slice(lastIndex, match.index)
      )
    );

    const mask = document.createElement("button");
    mask.className = "mask";
    mask.type = "button";
    mask.textContent = match[1];

    // クリックで表示・非表示を切り替える
    mask.addEventListener("click", () => {
      mask.classList.toggle("revealed");
    });

    container.appendChild(mask);

    lastIndex = regex.lastIndex;
  }

  container.appendChild(
    document.createTextNode(text.slice(lastIndex))
  );
}

// 問題一覧を表示する
function renderQuestions() {
  notesList.replaceChildren();

  const keyword = searchInput.value.toLowerCase();

  const filtered = questions.filter(item =>
    item.text.toLowerCase().includes(keyword)
  );

  noteCount.textContent = questions.length;

  filtered.forEach((item, index) => {
    const card = document.createElement("div");
    card.className = "note-card";

    const content = document.createElement("div");
    content.className = "note-content";

    renderMaskedText(item.text, content);

    const actions = document.createElement("div");
    actions.className = "note-actions";

    // 編集ボタン
    const editButton = document.createElement("button");
    editButton.textContent = "編集";

    editButton.addEventListener("click", () => {
      input.value = item.text;
      questions = questions.filter(q => q.id !== item.id);
      saveData();
      renderQuestions();
      input.focus();
    });

    // 削除ボタン
    const deleteButton = document.createElement("button");
    deleteButton.textContent = "削除";

    deleteButton.addEventListener("click", () => {
      if (!confirm("この問題を削除しますか？")) return;

      questions = questions.filter(q => q.id !== item.id);
      saveData();
      renderQuestions();
    });

    actions.append(editButton, deleteButton);
    card.append(content, actions);

    notesList.appendChild(card);
  });
}

// 検索
searchInput.addEventListener("input", renderQuestions);

// 最初の表示
renderQuestions();