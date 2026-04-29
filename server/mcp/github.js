import axios from "axios";

export async function getGithub(username) {
  const res = await axios.get(`https://api.github.com/users/${username}`);
  return `User ${res.data.login} has ${res.data.public_repos} public repositories`;
}
