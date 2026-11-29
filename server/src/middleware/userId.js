// No login: the browser generates a UUID and sends it on every request.
const ID_RE = /^[a-zA-Z0-9-]{8,64}$/;

export function userId(req, res, next) {
  const id = req.header("x-user-id");
  if (!id || !ID_RE.test(id)) return res.status(400).json({ error: "Missing or invalid x-user-id header" });
  req.userId = id;
  next();
}