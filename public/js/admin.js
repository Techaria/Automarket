
document.addEventListener("DOMContentLoaded", () => {

  // ================================
  // API HELPERS
  // ================================
  async function loadCars() {
    const res = await fetch("/api/cars");
    const cars = await res.json();
    renderCarListings(cars);
  }

  async function addCarToDB(formData) {
    const res = await fetch("/api/cars", {
      method: "POST",
      body: formData
    });

    if (!res.ok) {
      const errorText = await res.text();
      throw new Error(errorText);
    }
    return res.json();
  }

  async function updateCarInDB(id, formData) {
    return fetch(`/api/cars/${id}`, {
      method: "PUT",
      body: formData
    });
  }

  async function deleteCarFromDB(id) {
    return fetch(`/api/cars/${id}`, { method: "DELETE" });
  }

  // ================================
  // RENDER
  // ================================
  function renderCarListings(cars) {
    const tabs = {
      all: document.getElementById("car-listings"),
      active: document.getElementById("active-listings"),
      pending: document.getElementById("pending-listings"),
      sold: document.getElementById("sold-listings")
    };

    Object.values(tabs).forEach(t => (t.innerHTML = ""));

    cars.forEach(car => {
      const row = document.createElement("tr");
      row.innerHTML = `
        <td>
          <div style="display:flex;align-items:center;gap:1rem;">
            <img src="${car.image || "/uploads/default-car.jpg"}" class="car-thumbnail">
            <div>
              <strong>${car.title}</strong>
              <div>${car.year} · ${car.brand}</div>
            </div>
          </div>
        </td>
        <td>$${Number(car.price).toLocaleString()}</td>
        <td><span class="status-badge status-${car.status}">${car.status}</span></td>
        <td>${new Date(car.created_at).toLocaleDateString()}</td>
        <td>
          <button class="btn btn-sm edit-btn" data-id="${car.id}">Edit</button>
          <button class="btn btn-sm btn-danger delete-btn" data-id="${car.id}">Remove</button>
        </td>
      `;

      tabs.all.appendChild(row);
      if (car.status === "active") tabs.active.appendChild(row.cloneNode(true));
      if (car.status === "pending") tabs.pending.appendChild(row.cloneNode(true));
      if (car.status === "sold") tabs.sold.appendChild(row.cloneNode(true));
    });
  }

  // ================================
  // ADD CAR
  // ================================
  const addCarForm = document.getElementById("add-car-form");

  addCarForm.addEventListener("submit", async e => {
    e.preventDefault();
    const formData = new FormData(addCarForm);

    try {
      await addCarToDB(formData);
      addCarForm.reset();
      document.getElementById("preview-container").style.display = "none";
      loadCars();
      alert("Car added successfully");
    } catch (err) {
      console.error(err);
    }
  });

  // ================================
  // EDIT CAR
  // ================================
  const editForm = document.getElementById("edit-car-form");

  editForm.addEventListener("submit", async e => {
    e.preventDefault();

    const id = document.getElementById("edit-car-id").value;
    const formData = new FormData();

    formData.append("title", editForm["edit-car-title"].value);
    formData.append("brand", editForm["edit-car-brand"].value);
    formData.append("model", editForm["edit-car-model"].value);
    formData.append("year", editForm["edit-car-year"].value);
    formData.append("price", editForm["edit-car-price"].value);
    formData.append("mileage", editForm["edit-car-mileage"].value);
    formData.append("fuel_type", editForm["edit-car-fuel"].value);
    formData.append("transmission", editForm["edit-car-transmission"].value);
    formData.append("car_condition", editForm["edit-car-condition"].value);
    formData.append("description", editForm["edit-car-description"].value);
    formData.append("status", editForm["edit-car-status"].value);

    const image = document.getElementById("edit-car-image").files[0];
    if (image) formData.append("image", image);

    await updateCarInDB(id, formData);
    document.getElementById("edit-modal").style.display = "none";
    loadCars();
    alert("Car updated successfully");
  });

  // ================================
  // ACTION BUTTONS
  // ================================
  document.addEventListener("click", async e => {
    const id = e.target.dataset.id;
    if (!id) return;

    if (e.target.classList.contains("delete-btn")) {
      if (confirm("Delete this car?")) {
        await deleteCarFromDB(id);
        loadCars();
      }
    }

    if (e.target.classList.contains("edit-btn")) {
      const car = await fetch(`/api/cars/${id}`).then(r => r.json());

      document.getElementById("edit-car-id").value = car.id;
      document.getElementById("edit-car-title").value = car.title;
      document.getElementById("edit-car-brand").value = car.brand;
      document.getElementById("edit-car-model").value = car.model;
      document.getElementById("edit-car-year").value = car.year;
      document.getElementById("edit-car-price").value = car.price;
      document.getElementById("edit-car-mileage").value = car.mileage;
      document.getElementById("edit-car-fuel").value = car.fuel_type;
      document.getElementById("edit-car-transmission").value = car.transmission;
      document.getElementById("edit-car-condition").value = car.car_condition;
      document.getElementById("edit-car-description").value = car.description;
      document.getElementById("edit-car-status").value = car.status;

      document.getElementById("edit-modal").style.display = "block";
    }
  });

  // ================================
  // MODAL CLOSE
  // ================================
  document.querySelector(".close-modal").onclick = () => {
    document.getElementById("edit-modal").style.display = "none";
  };

  // ================================
  // INIT
  // ================================
  loadCars();
});
