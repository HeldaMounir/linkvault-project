let body = document.getElementById("bookmarksGrid");

async function getbookmark() {
  try {
    const token = localStorage.getItem("token");

    let res = await fetch("http://linkvaultapi.runasp.net/api/bookmarks", {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    let data = await res.json();
    console.log(data)

    let empty = document.getElementById("emptyBookmarks");

    body.innerHTML = "";

    if (data.length === 0) {
      if (empty) empty.style.display = "block";
      return;
    }

    if (empty) empty.style.display = "none";

    

    data.forEach(book => {
      body.innerHTML += `
<div class="col-md-6 col-lg-4">
  <div class="card bookmark-card p-4 h-100">

    <div class="d-flex justify-content-between align-items-center mb-3">

      <span class="badge ">
      Category:  ${book.categoryName || "Category"}

      </span>
      <span class="badge ">
       Notes: ${book.notesCount}

      </span>
      

      <div class="d-flex gap-2">

        <!-- favorite -->
        <div class="action-icon favorite }"
             onclick="toggleFavorite(${book.id} , ${book.isFavorite} , this)">
          <i class="bi bi-star${book.favorite ? "-fill" : ""}"></i>
        </div>

        <!-- archived -->
       <div class="action-icon archived }"
     onclick="toggleArchive(${book.id}, ${book.isArchived} , this)">
  <i class="bi bi-archive${book.isArchived ? "-fill" : ""}"></i>
</div>

 <button class="btn btn-outline-secondary btn-sm"
          onclick="editBookmark(${book.id})">
    <i class="bi bi-pencil"></i>
  </button>

      </div>
    </div>

    <h5 class="fw-bold mb-2">
      ${book.title}
    </h5>

    <div class="url-box mb-2">
      ${book.url}
    </div>

    <small class="text-muted d-block mb-3">
      <i class="bi bi-calendar-event me-1"></i>
      Created: ${book.createdAt ? new Date(book.createdAt).toLocaleDateString() : ""}
    </small>

    <a href="${book.url}" target="_blank" class="btn btn-primary w-100 mb-2">
      Visit
    </a>
    <button class="btn btn-outline-primary btn-sm"
        onclick="bookmarknotes(${book.id})">
  View Notes
</button>
<button class="btn btn-outline-primary btn-sm mt-2"
          onclick="openBookmarkNoteModal(${book.id})">
    Add Note
  </button>

  </div>
</div>
`;
    });

  } catch (err) {
    console.log(err);
  }
}

getbookmark();

async function getCategories() {
  try {
    const res = await fetch("http://linkvaultapi.runasp.net/api/categories", {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`
      }
    });

    const data = await res.json();

    const select = document.getElementById("categoryId");

    select.innerHTML = `<option value="">Select Category</option>`;

    data.forEach(cat => {
      select.innerHTML += `
        <option value="${cat.id}">
          ${cat.categoryName}
        </option>
      `;
    });

  } catch (err) {
    console.log(err);
  }
}

getCategories();

function toggleFavorite(id, favorite, element) {

  const newState = !favorite;

  element.classList.toggle("active");

  let icon = element.querySelector("i");

  if (newState) {
    icon.classList.remove("bi-star");
    icon.classList.add("bi-star-fill");
  } else {
    icon.classList.remove("bi-star-fill");
    icon.classList.add("bi-star");
  }

  console.log("new favorite:", newState);
  
}
function toggleArchive(id, archived, element) {
  const newState = !archived;

  element.classList.toggle("active");

  let icon = element.querySelector("i");
  if (newState) {
    icon.classList.remove("bi-archive");
    icon.classList.add("bi-archive-fill");
  } else {
    icon.classList.remove("bi-archive-fill");
    icon.classList.add("bi-archive");
  }

  console.log("Bookmark ID:", id, "New Archive State:", newState);

}
// ================= EDIT =================

async function editBookmark(id) {
  try {
    const res = await fetch(`http://linkvaultapi.runasp.net/api/bookmarks/${id}`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`
      }
    });

    const data = await res.json();

    document.getElementById("title").value = data.title;
    document.getElementById("url").value = data.url;

    document.getElementById("categoryId").value = data.categoryId;

    document.getElementById("bookmarkId").value = id;

    const modal = new bootstrap.Modal(
      document.getElementById("bookmarkModal")
    );

    modal.show();

  } catch (err) {
    console.log(err);
  }
}



//add
const bookmarkForm = document.getElementById("bookmarkForm");

if (bookmarkForm) {
  bookmarkForm.addEventListener("submit", async function (e) {
    e.preventDefault();

    const title = document.getElementById("title").value;
    const url = document.getElementById("url").value;
    const categoryId = document.getElementById("categoryId").value;
    const id = document.getElementById("bookmarkId").value;
 if (!categoryId) {
      alert("Please select a category");
      return;
    }
    try {
      let res;

      if (id) {
        res = await fetch(`http://linkvaultapi.runasp.net/api/bookmarks/${id}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${localStorage.getItem("token")}`
          },
          body: JSON.stringify({
            title,
            url,
            categoryId: +categoryId
          })
        });

      } else {
        res = await fetch("http://linkvaultapi.runasp.net/api/bookmarks", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${localStorage.getItem("token")}`
          },
          body: JSON.stringify({
            title,
            url,
            categoryId: +categoryId
          })
        });
      }

      await res.json();

      getbookmark();

      const modal = bootstrap.Modal.getInstance(
        document.getElementById("bookmarkModal")
      );

      if (modal) modal.hide();

      bookmarkForm.reset();
      document.getElementById("bookmarkId").value = "";

    } catch (err) {
      console.log(err);
    }
  });
}




async function deleteBookmark(id) {
  try {
    await fetch(`http://linkvaultapi.runasp.net/api/bookmarks/${id}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`
      }
    });

    getbookmark();

  } catch (err) {
    console.log(err);
  }
}



///////////notes////////////////

function updateCounters(data) {
  const total = document.getElementById("totalNotes");
  const pinned = document.getElementById("pinnedNotes");

  if (!total || !pinned) return;

  total.innerHTML = data.length;
  pinned.innerHTML = data.filter(n => n.pinned).length;
}

let content = document.getElementById("notesGrid");

async function getNotes() {
  try {
    const token = localStorage.getItem("token");

    const res = await fetch("http://linkvaultapi.runasp.net/api/notes", {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    const data = await res.json();
    console.log(data)
    updateCounters(data);

    const empty = document.getElementById("emptyNotes");

    content.innerHTML = "";

    if (data.length === 0) {
      empty.style.display = "block";
      return;
    }

    empty.style.display = "none";

    data.forEach(note => {
     content.innerHTML += `
  <div class="col-md-6 col-lg-4">
    <div class="card bookmark-card p-4 h-100 ${note.isPinned ? "border border-warning" : ""}">

      <!-- top -->
      <div class="d-flex justify-content-between align-items-center mb-3">

        <span class="badge ">
          ${note.categoryName || "No Category"}
        </span>

        ${note.isPinned ? `
          <span class="badge bg-warning text-dark">
            <i class="bi bi-pin-angle-fill me-1"></i>Pinned
          </span>
        ` : ""}

        <div class="dropdown">
          <button class="btn btn-light btn-sm rounded-circle"
                  data-bs-toggle="dropdown">
            <i class="bi bi-three-dots"></i>
          </button>

          <ul class="dropdown-menu border-0 shadow">
            <li>
              <button class="dropdown-item"
                      onclick="editNote(${note.id})">
                <i class="bi bi-pencil me-2"></i>Edit
              </button>
            </li>

            <li>
              <button class="dropdown-item"
                      onclick="pinNote(${note.id})">
                <i class="bi bi-pin-angle me-2"></i>
                ${note.isPinned ? "Unpin" : "Pin"}
              </button>
            </li>

            <li>
              <button class="dropdown-item text-danger"
                      onclick="deleteNote(${note.id})">
                <i class="bi bi-trash me-2"></i>Delete
              </button>
            </li>
          </ul>
        </div>
      </div>

      <!-- title -->
      <h2 class="fw-bold mb-3">
        ${note.title}
      </h2>

     
      <p class="text-muted mb-4">
        ${note.content}
      </p>


    
      <div class="mt-auto border-top pt-3">

        <small class="d-block text-secondary mb-2">
          <i class="bi bi-folder me-1"></i>
          Category: ${note.categoryName || "Unknown"}
        </small>

        <small class="d-block text-secondary">
          <i class="bi bi-calendar-event me-1"></i>
          Created: ${
            note.createdAt
              ? new Date(note.createdAt).toLocaleDateString()
              : "N/A"
          }
        </small>

      </div>

    </div>
  </div>
`;
    });

  } catch (err) {
    console.log(err);
  }
}

getNotes();

async function editNote(id) {
  try {
    const res = await fetch(`http://linkvaultapi.runasp.net/api/notes/${id}`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`
      }
    });

    const data = await res.json();

    document.getElementById("noteTitle").value = data.title;
    document.getElementById("noteContent").value = data.content;
    document.getElementById("noteId").value = id;

    const modal = new bootstrap.Modal(
      document.getElementById("noteModal")
    );

    modal.show();

  } catch (err) {
    console.log(err);
  }
}
//add
const noteForm = document.getElementById("noteForm");

if (noteForm) {
  noteForm.addEventListener("submit", async function (e) {
    e.preventDefault();

    const title = document.getElementById("noteTitle").value;
    const content = document.getElementById("noteContent").value;
    const categoryId = document.getElementById("noteCategoryId").value;

    try {
      const res = await fetch("http://linkvaultapi.runasp.net/api/notes", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`
        },
        body: JSON.stringify({
          title,
          content,
          categoryId: Number(categoryId),
            ///lsa hkml hnaaaa 
        })
      });

      const data = await res.json();
      console.log(data);

      getNotes();

      const modal = bootstrap.Modal.getInstance(
        document.getElementById("noteModal")
      );

      if (modal) modal.hide();

      noteForm.reset();

    } catch (err) {
      console.log(err);
    }
  });
}
//delete
async function deleteNote(id) {
  try {
    await fetch(`http://linkvaultapi.runasp.net/api/notes/${id}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`
      }
    });

    getNotes();

  } catch (err) {
    console.log(err);
  }
}

//pin //fe hna moshkla f al patch
async function pinNote(id) {
  try {
    await fetch(`http://linkvaultapi.runasp.net/api/notes/${id}/pin`, {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`
      }
    });

    getNotes();

  } catch (err) {
    console.log(err);
  }
}

async function bookmarknotes(bookmarkId) {
  try {
    const token = localStorage.getItem("token");

    const res = await fetch(
      `http://linkvaultapi.runasp.net/api/bookmarks/${bookmarkId}/notes`,
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    const data = await res.json();
    console.log(data)

    const section = document.getElementById("bookmarkNotesSection");
    const container = document.getElementById("bookmarkNotesContainer");

    if (!container || !section) return;

    section.classList.remove("d-none");
    container.innerHTML = "";

    if (!data || data.length === 0) {
      container.innerHTML = `
        <div class="col-12 text-center text-muted">
          No notes for this bookmark
        </div>
      `;
      return;
    }

    data.forEach(note => {
      container.innerHTML += `
        <div class="col-md-4">
          <div class="card shadow-sm border-0 rounded-4 p-3 h-100">

            <div class="d-flex justify-content-between align-items-center mb-2">
              <h6 class="fw-bold mb-0">${note.content}</h6>

              ${
                note.isPinned
                  ? `<span class="badge bg-warning text-dark">Pinned</span>`
                  : ""
              }
            </div>

            <small class="text-secondary">
              <i class="bi bi-calendar-event me-1"></i>
              ${note.createdAt}
            </small>
            <button
  class="btn btn-outline-danger btn-sm w-100 mt-4"
  onclick="deleteBookmarkNote(${bookmarkId}, ${note.id})"
>
  <i class="bi bi-trash me-1"></i>
  Delete
</button>

          </div>
        </div>
      `;
    });

  } catch (err) {
    console.log(err);
  }
}



function openBookmarkNoteModal(bookmarkId) {
  document.getElementById("bookmarkNoteId").value = bookmarkId;

  const modal = new bootstrap.Modal(
    document.getElementById("bookmarkNoteModal")
  );

  modal.show();
}


// add
async function addBookmarkNote(bookmarkId) {
  try {
    const token = localStorage.getItem("token");

    const content = document.getElementById("noteContent").value;
   

    const res = await fetch(
      `http://linkvaultapi.runasp.net/api/bookmarks/${bookmarkId}/notes`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          content,
        })
      }
    );

    const data = await res.json();
    console.log("note added:", data);

    const modal = bootstrap.Modal.getInstance(
      document.getElementById("bookmarkNoteModal")
    );

    if (modal) modal.hide();

    document.getElementById("bookmarkNoteForm").reset();

    bookmarknotes(bookmarkId);

  } catch (err) {
    console.log(err);
  }
}


// submit 
const bookmarkNoteForm = document.getElementById("bookmarkNoteForm");

if (bookmarkNoteForm) {
  bookmarkNoteForm.addEventListener("submit", function (e) {
    e.preventDefault();

    const bookmarkId =
      document.getElementById("bookmarkNoteId").value;

    addBookmarkNote(bookmarkId);
  });
}
///delete
async function deleteBookmarkNote(bookmarkId, noteId) {
  try {
    const token = localStorage.getItem("token");

    await fetch(
      `http://linkvaultapi.runasp.net/api/bookmarks/${bookmarkId}/notes/${noteId}`,
      {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    // refresh
    bookmarknotes(bookmarkId);

  } catch (err) {
    console.log(err);
  }
}