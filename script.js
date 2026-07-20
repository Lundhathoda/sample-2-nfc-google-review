// ============================================================================
// CONFIG
// ============================================================================

// TODO: Replace with your real Google review link, e.g.
// "https://search.google.com/local/writereview?placeid=YOUR_PLACE_ID"
const GOOGLE_REVIEW_URL = "https://acesse.one/u0hztl5";

// Holds the review text currently generated/edited by the user.
let reviewText = "";

// Holds the star rating (1-5) currently selected by the user.
let selectedRating = 0;

// ============================================================================
// DOM REFERENCES
// ============================================================================

const stepRating   = document.getElementById("step-rating");
const stepLoading   = document.getElementById("step-loading");
const stepReview    = document.getElementById("step-review");

const starButtons   = document.querySelectorAll(".star");
const generateBtn   = document.getElementById("generateBtn");

const reviewBox      = document.getElementById("reviewBox");
const continueBtn    = document.getElementById("continueBtn");
const startOverBtn   = document.getElementById("startOverBtn");

const toast = document.getElementById("toast");

// ============================================================================
// PLACEHOLDER REVIEW TEXT (swap out generateReviewFromAPI for a real call later)
// ============================================================================

const PLACEHOLDER_REVIEWS = {
  5: "Excellent service! Friendly staff and a wonderful experience. Highly recommended.",
  4: "Very good experience. The team was professional and helpful.",
  3: "It was a decent experience overall with some room for improvement.",
  2: "The experience could have been better. I appreciate the effort.",
  1: "I wasn't satisfied with my experience.",
};

/**
 * Simulates an API call that generates a review based on a star rating.
 * Replace the body of this function with a real fetch() call to the
 * OpenAI API (or your backend) when ready. Keep the same signature
 * (accepts a rating, returns a Promise that resolves to a string) so the
 * rest of the app doesn't need to change.
 *
 * Example future implementation:
 *   async function generateReviewFromAPI(rating) {
 *     const response = await fetch("/api/generate-review", {
 *       method: "POST",
 *       headers: { "Content-Type": "application/json" },
 *       body: JSON.stringify({ rating }),
 *     });
 *     const data = await response.json();
 *     return data.review;
 *   }
 */
function generateReviewFromAPI(rating) {
  return new Promise((resolve) => {
    // Simulated network delay
    setTimeout(() => {
      resolve(PLACEHOLDER_REVIEWS[rating] || PLACEHOLDER_REVIEWS[5]);
    }, 1200);
  });
}

// ============================================================================
// STAR RATING
// ============================================================================

starButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const value = Number(btn.dataset.value);
    setRating(value);
  });
});

function setRating(value) {
  selectedRating = value;

  starButtons.forEach((btn) => {
    const btnValue = Number(btn.dataset.value);
    const isFilled = btnValue <= value;

    btn.classList.toggle("filled", isFilled);
    btn.setAttribute("aria-checked", String(btnValue === value));

    // Re-trigger the pop animation on the newly filled stars
    if (isFilled) {
      btn.style.animation = "none";
      // Force reflow so the animation can restart
      void btn.offsetWidth;
      btn.style.animation = "";
    }
  });

  // Enable the Generate Review button once a valid rating (1-5) is chosen
  generateBtn.disabled = !(value >= 1 && value <= 5);
}

// ============================================================================
// STEP NAVIGATION
// ============================================================================

function showStep(step) {
  [stepRating, stepLoading, stepReview].forEach((el) => el.classList.add("hidden"));
  step.classList.remove("hidden");
}

// ============================================================================
// GENERATE REVIEW FLOW
// ============================================================================

generateBtn.addEventListener("click", async () => {
  if (selectedRating < 1 || selectedRating > 5) return;

  showStep(stepLoading);

  try {
    const generated = await generateReviewFromAPI(selectedRating);
    reviewText = generated;
    reviewBox.value = reviewText;
    showStep(stepReview);
  } catch (error) {
    // If the API call fails, fall back to a safe default and let the
    // user edit it manually rather than leaving them stuck.
    console.error("Failed to generate review:", error);
    reviewText = PLACEHOLDER_REVIEWS[selectedRating] || PLACEHOLDER_REVIEWS[5];
    reviewBox.value = reviewText;
    showStep(stepReview);
  }
});

// Keep reviewText in sync if the user edits the textarea
reviewBox.addEventListener("input", () => {
  reviewText = reviewBox.value;
});

// ============================================================================
// CONTINUE TO GOOGLE FLOW
// ============================================================================

continueBtn.addEventListener("click", async () => {
  try {
    await copyToClipboard(reviewText);
  } catch (error) {
    console.error("Clipboard copy failed:", error);
  }

  showToast("Review copied! Paste it into Google.");

  window.setTimeout(() => {
    window.location.href = GOOGLE_REVIEW_URL;
  }, 800);
});

/**
 * Copies the given text to the clipboard, using the modern Clipboard API
 * with a fallback for older browsers / non-secure contexts.
 */
async function copyToClipboard(text) {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return;
  }

  // Fallback: create a temporary textarea and use execCommand
  const tempTextarea = document.createElement("textarea");
  tempTextarea.value = text;
  tempTextarea.style.position = "fixed";
  tempTextarea.style.opacity = "0";
  document.body.appendChild(tempTextarea);
  tempTextarea.focus();
  tempTextarea.select();
  document.execCommand("copy");
  document.body.removeChild(tempTextarea);
}

// ============================================================================
// TOAST NOTIFICATION
// ============================================================================

let toastTimeout;

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");

  window.clearTimeout(toastTimeout);
  toastTimeout = window.setTimeout(() => {
    toast.classList.remove("show");
  }, 3000);
}

// ============================================================================
// START OVER
// ============================================================================

startOverBtn.addEventListener("click", () => {
  selectedRating = 0;
  reviewText = "";
  reviewBox.value = "";

  starButtons.forEach((btn) => {
    btn.classList.remove("filled");
    btn.setAttribute("aria-checked", "false");
  });

  generateBtn.disabled = true;
  showStep(stepRating);
});
