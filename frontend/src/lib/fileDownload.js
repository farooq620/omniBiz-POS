// Backend ke protected PDF/Excel routes browser ke seedhe <a href> se nahi khulte,
// kyunke us tarah ki request mein login token nahi ja sakta. Isliye pehle axios se
// (jo token khud jodta hai) file fetch karte hain, phir usay tab mein khol dete hain
// ya device par save kar dete hain.

export async function openFileInNewTab(api, url, onError) {
  const win = window.open("", "_blank");
  try {
    const res = await api.get(url, { responseType: "blob" });
    const blobUrl = URL.createObjectURL(res.data);
    win.location.href = blobUrl;
  } catch (err) {
    win?.close();
    onError?.(err);
  }
}

export async function downloadFile(api, url, filename, onError) {
  try {
    const res = await api.get(url, { responseType: "blob" });
    const blobUrl = URL.createObjectURL(res.data);
    const link = document.createElement("a");
    link.href = blobUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(blobUrl);
  } catch (err) {
    onError?.(err);
  }
}