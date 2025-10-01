function randomUsername() {
  const randomString = Math.random().toString(36).substring(2, 7);
  const username = `${randomString}`; // You can add prefixes/suffixes if needed, e.g., `user_${randomString}`
  return username;
}

// You can export it if you want to import it into your test files
module.exports = {
  randomUsername
};