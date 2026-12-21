const offers = [...document.querySelectorAll('input[name="pack"]')];
const sizeButtons = [...document.querySelectorAll(".size-option")];
const deliveryOptions = [...document.querySelectorAll(".delivery-option")];
const summaryQuantity = document.querySelector(".summary-quantity");
const summaryPrice = document.querySelector(".summary-price");
const wishlistButton = document.querySelector(".wishlist-button");
const wishlistLabel = document.querySelector(".wishlist-label");
const heroImage = document.querySelector(".hero-image img");
const galleryImages = [...document.querySelectorAll("[data-gallery-image]")];
const productOptions = ["Κοτόπουλο για ενήλικους", "Σολομός για ηλικιωμένους", "Αρνί για κουτάβια"];
const productChoicesByPack = new Map();
const selectedPackBySize = new Map([
  ["regular", offers.find((offer) => offer.checked).value],
  ["mini", "2x900g"],
]);

function updatePrimaryProductImage(size) {
  const isMini = size === "mini";
  const image = isMini
    ? {
        src: "assets/mini-variety-pack.png",
        alt: "Ποικιλία συσκευασιών Platinum Mini",
        label: "Προβολή συσκευασιών Mini",
      }
    : {
        src: "assets/adult-chicken.png",
        alt: "Συσκευασία Platinum Adult Chicken με φρέσκο κοτόπουλο",
        label: "Προβολή συσκευασίας προϊόντος",
      };
  const primaryThumbnail = galleryImages[0];

  primaryThumbnail.querySelector("img").src = image.src;
  primaryThumbnail.dataset.imageAlt = image.alt;
  primaryThumbnail.setAttribute("aria-label", image.label);
  heroImage.src = image.src;
  heroImage.alt = image.alt;

  galleryImages.forEach((thumbnail, index) => {
    const isSelected = index === 0;
    thumbnail.classList.toggle("is-active", isSelected);
    thumbnail.setAttribute("aria-pressed", String(isSelected));
  });
}

galleryImages.forEach((thumbnail) => {
  thumbnail.addEventListener("click", () => {
    const image = thumbnail.querySelector("img");
    heroImage.src = image.src;
    heroImage.alt = thumbnail.dataset.imageAlt;

    galleryImages.forEach((galleryImage) => {
      const isSelected = galleryImage === thumbnail;
      galleryImage.classList.toggle("is-active", isSelected);
      galleryImage.setAttribute("aria-pressed", String(isSelected));
    });
  });
});

function updateSelectedOffer() {
  const selectedOffer = offers.find((offer) => offer.checked);
  if (!selectedOffer) return;

  const row = selectedOffer.closest(".offer-row");
  const quantity = row.querySelector(".quantity").textContent.trim();
  const price = row.querySelector(".price").textContent.trim();

  document.querySelectorAll(".offer-row").forEach((offerRow) => {
    offerRow.classList.toggle("is-current", offerRow === row);
  });
  summaryQuantity.textContent = quantity;
  summaryPrice.textContent = price;
  renderProductChoices(selectedOffer, row);
}

function renderProductChoices(selectedOffer, row) {
  document.querySelector(".product-selection")?.remove();

  const productCount = Number.parseInt(selectedOffer.value, 10);
  const bagSize = selectedOffer.value.split("x")[1];
  const bagWeight = bagSize.endsWith("g")
    ? `${bagSize.slice(0, -1)} g`
    : `${bagSize.replace(".", ",")} kg`;
  const savedChoices = productChoicesByPack.get(selectedOffer.value) ?? [];
  const selection = document.createElement("section");
  selection.className = "product-selection";
  selection.setAttribute("aria-label", `Επιλογή ${productCount} προϊόντων`);

  const heading = document.createElement("p");
  heading.className = "selection-heading";
  heading.textContent = `Επίλεξε προϊόν για καθεμία από τις ${productCount} σακούλες`;

  const choices = document.createElement("div");
  choices.className = "product-selectors";

  for (let index = 0; index < productCount; index += 1) {
    const choice = document.createElement("label");
    choice.className = "product-choice";

    const label = document.createElement("span");
    label.textContent = `Προϊόν ${index + 1}`;

    const select = document.createElement("select");
    select.setAttribute("aria-label", `Επιλογή προϊόντος ${index + 1}`);
    select.dataset.productIndex = String(index);
    select.required = true;

    const placeholder = document.createElement("option");
    placeholder.value = "";
    placeholder.textContent = "Επίλεξε προϊόν";
    placeholder.disabled = true;
    placeholder.selected = !savedChoices[index];
    select.append(placeholder);

    productOptions.forEach((product) => {
      const option = document.createElement("option");
      option.value = product;
      option.textContent = `${product} (${bagWeight})`;
      option.selected = savedChoices[index] === product;
      select.append(option);
    });

    select.addEventListener("change", () => {
      const currentChoices = [...choices.querySelectorAll("select")].map((item) => item.value);
      productChoicesByPack.set(selectedOffer.value, currentChoices);
    });

    choice.append(label, select);
    choices.append(choice);
  }

  selection.append(heading, choices);
  row.insertAdjacentElement("afterend", selection);
}

offers.forEach((offer) => {
  offer.addEventListener("change", () => {
    selectedPackBySize.set(offer.closest(".offer-group").dataset.packSize, offer.value);
    updateSelectedOffer();
  });
});

sizeButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const selectedSize = button.dataset.size;
    sizeButtons.forEach((sizeButton) => {
      const isSelected = sizeButton === button;
      sizeButton.classList.toggle("is-selected", isSelected);
      sizeButton.setAttribute("aria-pressed", String(isSelected));
    });

    document.querySelectorAll(".offer-group[data-pack-size]").forEach((group) => {
      group.hidden = group.dataset.packSize !== selectedSize;
    });

    const selectedOffer = offers.find((offer) => offer.value === selectedPackBySize.get(selectedSize));
    if (selectedOffer) {
      selectedOffer.checked = true;
      updateSelectedOffer();
    }
    updatePrimaryProductImage(selectedSize);
  });
});

deliveryOptions.forEach((option) => {
  option.addEventListener("click", () => {
    deliveryOptions.forEach((deliveryOption) => {
      const isSelected = deliveryOption === option;
      deliveryOption.classList.toggle("is-selected", isSelected);
      deliveryOption.setAttribute("aria-pressed", String(isSelected));
    });
  });
});


document.querySelector(".cart-button").addEventListener("click", () => {
  const selectedOffer = offers.find((offer) => offer.checked);
  const selectedProducts = productChoicesByPack.get(selectedOffer.value) ?? [];
  if (selectedProducts.length !== Number.parseInt(selectedOffer.value, 10) || selectedProducts.includes("")) {
    [...document.querySelectorAll(".product-selection select")].find((choice) => !choice.value)?.focus();
  }
});

updateSelectedOffer();
