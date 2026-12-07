const searchForm = document.getElementById("search-form");
const searchInput = document.getElementById("search-input");
const results = document.getElementById("results");
const resultCount = document.getElementById("result-count");

searchForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const query = searchInput.value.trim();
  if (!query) {
    return;
  }

  const url = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(query)}&gsrnamespace=6&gsrlimit=24&prop=imageinfo&iiprop=url&iiurlwidth=640&format=json&origin=*`;

  results.innerHTML = "";
  results.setAttribute("aria-busy", "true");
  resultCount.textContent = `Searching the archive for “${query}”…`;

  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Image search failed (${response.status}). Please try again.`);
    }

    const data = await response.json();
    const pages = Object.values(data.query?.pages ?? {}).sort(
      (first, second) => (first.index ?? 0) - (second.index ?? 0)
    );
    const imagePages = pages.filter((page) => page.imageinfo?.[0]?.thumburl || page.imageinfo?.[0]?.url);

    results.innerHTML = "";

    for (const page of imagePages) {
      const imageInfo = page.imageinfo[0];
      const imageUrl = imageInfo.thumburl || imageInfo.url;
      const title = page.title.replace(/^File:/, "").replace(/_/g, " ");
      const card = document.createElement("figure");
      const link = document.createElement("a");
      const image = document.createElement("img");
      const caption = document.createElement("figcaption");

      card.className = "result-card";
      link.href = imageInfo.descriptionurl || imageInfo.url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      image.src = imageUrl;
      image.alt = title;
      image.loading = "lazy";
      caption.textContent = title;

      link.appendChild(image);
      card.appendChild(link);
      card.appendChild(caption);
      results.appendChild(card);
    }

    resultCount.textContent = `Showing ${imagePages.length} ${imagePages.length === 1 ? "result" : "results"} for “${query}”`;

    if (imagePages.length === 0) {
      const emptyState = document.createElement("p");
      emptyState.className = "empty-state";
      emptyState.textContent = `No images found for “${query}”. Try another search.`;
      results.appendChild(emptyState);
    }
  } catch (error) {
    resultCount.textContent = "The search couldn’t be completed.";
    const errorMessage = document.createElement("p");
    errorMessage.className = "empty-state";
    errorMessage.textContent = error instanceof Error ? error.message : "Something went wrong. Please try again.";
    results.appendChild(errorMessage);
  } finally {
    results.setAttribute("aria-busy", "false");
  }
});
