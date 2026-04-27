
        function formatPrice(price) {
          return Number(price).toLocaleString();
        }
      
        function renderCars(cars) {
          const carsContainer = document.getElementById("carsContainer");
          carsContainer.innerHTML = "";
      
          if (!cars.length) {
            carsContainer.innerHTML = "<p>No cars available</p>";
            return;
          }
      
          cars.forEach(car => {
            const card = document.createElement("div");
            card.className = "car-card-wrapper";
      
            card.innerHTML = `
              <div class="car-card">
                <img src="${car.image}" alt="${car.title}" class="car-image">
      
                <div class="car-details">
                  <h3 class="car-title">${car.title}</h3>
                  <p class="car-type">
                    ${car.brand} • ${car.model} • ${car.year}
                  </p>
      
                  <div class="car-specs">
                    <div class="spec-item">
                      🚗 ${car.transmission}
                    </div>
                    <div class="spec-item">
                      ⛽ ${car.fuel_type}
                    </div>
                    <div class="spec-item">
                      📍 ${Number(car.mileage).toLocaleString()} km
                    </div>
                    <div class="spec-item">
                      ✅ ${car.car_condition}
                    </div>
                  </div>
      
                  <div class="car-footer">
                    <div class="car-price">
                      $${formatPrice(car.price)}
                    </div>
                    <button class="rent-btn">View Details</button>
                  </div>
                </div>
              </div>
            `;
      
            carsContainer.appendChild(card);
          });
        }
      
        async function fetchCars() {
          try {
            const res = await fetch("/api/cars");
            const cars = await res.json();
            renderCars(cars);
          } catch (err) {
            console.error("Failed to load cars", err);
          }
        }
      
        document.addEventListener("DOMContentLoaded", () => {
          fetchCars();
      
          document.querySelectorAll(".filter-btn").forEach(btn => {
            btn.addEventListener("click", () => {
              document.querySelector(".filter-btn.active")?.classList.remove("active");
              btn.classList.add("active");
            });
          });
        });
      