(() => {
  const input = document.getElementById("query");
  const count = document.getElementById("count");
  const empty = document.querySelector(".empty");
  const normalize = text => text.toLowerCase().replace(/[^a-z0-9]/g, "");
  const titles = Array.from(document.querySelectorAll(".tile"), tile => ({
    tile,
    keys: [tile.querySelector("h2").textContent, tile.pathname, tile.dataset.alias || ""].map(normalize),
  }));

  function filter() {
    const query = normalize(input.value);
    let total = 0;
    for (const {tile, keys} of titles) {
      tile.hidden = !keys.some(key => key.includes(query));
      if (!tile.hidden) total++;
    }
    count.textContent = total;
    empty.hidden = total !== 0;
  }

  input.addEventListener("input", filter);
  empty.querySelector("button").addEventListener("click", () => {
    input.value = "";
    filter();
    input.focus();
  });
  document.querySelector(".controls").hidden = false;
  filter();
})();
