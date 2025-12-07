const fs = require("node:fs");
const path = require("node:path");
const { createGzip } = require("node:zlib");
const zip = createGzip();
4;
const http = require("node:http");

// Question #1

const filepath = "./big.txt";

const stream = fs.createReadStream(filepath, {
  encoding: "utf-8",
});

stream.on("data", (chunk) => {
  // console.log("log each chunk ");
});

stream.on("end", () => {
  console.log("EOF...");
});

// Question #2

const sourcePath = "./source.txt";
const destPath = "./dest.txt";

const readStream = fs.createReadStream(sourcePath);
const writeStream = fs.createWriteStream(destPath);

readStream.pipe(writeStream);

writeStream.on("finish", () => {
  console.log("File copied using streams");
});

// Question #3

const zDestPath = "./data.txt.gz";

const zWriteStream = fs.createWriteStream(zDestPath);

readStream.pipe(zip).pipe(zWriteStream);

//Question #4

const port = 3000;
const usersPath = "./users.json";

const server = http.createServer((req, res) => {
  const { method, url } = req;
  let id;
  let urlID = url.split("/")[2];

  if (url === "/user" && method === "POST") {
    let data = "";
    req.on("data", (chunk) => {
      data += chunk;
    });
    req.on("end", () => {
      const newUser = JSON.parse(data);
      const { email } = newUser;
      fs.readFile(usersPath, { encoding: "utf-8" }, (error, data) => {
        if (error) {
          res.writeHead(500, { "content-type": "application/json" });
          return res.end(JSON.stringify({ message: "Can't read users file" }));
        }

        const users = JSON.parse(data);
        console.log({ users });

        const checkUserExist = users.find((user) => {
          return user.email == email;
        });

        if (checkUserExist) {
          res.writeHead(409, { "content-type": "application/json" });
          res.write(JSON.stringify({ message: "Email Exist" }));
          res.end();
        } else {
          newUser.id = Date.now();
          console.log({ newUser });
          users.push(newUser);
          fs.writeFile(usersPath, JSON.stringify(users), (error) => {
            if (error) {
              res.writeHead(500, { "content-type": "application/json" });
              return res.end(JSON.stringify({ message: "Error saving user" }));
            } else {
              res.writeHead(201, { "content-type": "application/json" });
              res.end(JSON.stringify({ message: "User added" }));
            }
          });
        }
      });
    });
  }
  if (url === `/user/${urlID}` && method === "PATCH") {
    let data = "";
    req.on("data", (chunk) => {
      data += chunk;
    });
    req.on("end", () => {
      const updateUser = JSON.parse(data);

      fs.readFile(usersPath, { encoding: "utf-8" }, (error, data) => {
        if (error) {
          res.writeHead(500, { "content-type": "application/json" });
          return res.end(JSON.stringify({ message: "Can't read users file" }));
        }

        const users = JSON.parse(data);

        const findUserId = users.find((user) => {
          return user.id == urlID;
        });

        if (findUserId) {
          fs.writeFile(usersPath, JSON.stringify(users), (error) => {
            if (error) {
              res.writeHead(500, { "content-type": "application/json" });
              return res.end(JSON.stringify({ message: "Error saving user" }));
            } else {
              const userIndex = users.findIndex((user) => user.id == urlID);
              users[userIndex] = {
                ...users[userIndex],
                ...updateUser,
              };

              fs.writeFile(usersPath, JSON.stringify(users), (error) => {
                if (error) {
                  res.writeHead(500, { "content-type": "application/json" });
                  return res.end(
                    JSON.stringify({ message: "Error updating user" })
                  );
                } else {
                  res.writeHead(201, { "content-type": "application/json" });
                  res.end(JSON.stringify({ message: "User updated" }));
                }
              });
            }
          });
        } else {
          res.writeHead(409, { "content-type": "application/json" });
          res.write(JSON.stringify({ message: "User Not Found" }));
          res.end();
        }
      });
    });
  }
  if (url === `/user/${urlID}` && method === "DELETE") {
    fs.readFile(usersPath, { encoding: "utf-8" }, (error, data) => {
      if (error) {
        res.writeHead(500, { "content-type": "application/json" });
        return res.end(JSON.stringify({ message: "Can't read users file" }));
      }

      const users = JSON.parse(data);

      const findUserId = users.find((user) => {
        return user.id == urlID;
      });

      if (findUserId) {
        fs.writeFile(usersPath, JSON.stringify(users), (error) => {
          if (error) {
            res.writeHead(500, { "content-type": "application/json" });
            return res.end(JSON.stringify({ message: "Error deleting user" }));
          } else {
            const userIndex = users.findIndex((user) => user.id == urlID);
            users.splice(userIndex, 1);
            fs.writeFile(usersPath, JSON.stringify(users), (error) => {
              if (error) {
                res.writeHead(500, { "content-type": "application/json" });
                return res.end(
                  JSON.stringify({ message: "Error updating user" })
                );
              } else {
                res.writeHead(201, { "content-type": "application/json" });
                res.end(
                  JSON.stringify({ message: "User deleted successfully" })
                );
              }
            });
          }
        });
      } else {
        res.writeHead(409, { "content-type": "application/json" });
        res.write(JSON.stringify({ message: "User Not Found" }));
        res.end();
      }
    });
  }
  if (url === "/user" && method === "GET") {
    let data = "";
    req.on("data", (chunk) => {
      data += chunk;
    });
    req.on("end", () => {
      fs.readFile(usersPath, { encoding: "utf-8" }, (error, data) => {
        if (error) {
          res.writeHead(500, { "content-type": "application/json" });
          return res.end(JSON.stringify({ message: "Can't read users file" }));
        }

        const users = JSON.parse(data);
        console.log({ users });
        res.writeHead(200, { "content-type": "application/json" });
        res.write(JSON.stringify({ users }));
        res.end();
      });
    });
  }
  if (url === `/user/${urlID}` && method === "GET") {
    fs.readFile(usersPath, { encoding: "utf-8" }, (error, data) => {
      if (error) {
        res.writeHead(500, { "content-type": "application/json" });
        return res.end(JSON.stringify({ message: "Can't read users file" }));
      }

      const users = JSON.parse(data);
      const findUserId = users.find((user) => {
        return user.id == urlID;
      });
      console.log({ findUserId });

      if (users.includes(findUserId)) {
        res.writeHead(409, { "content-type": "application/json" });
        res.write(JSON.stringify(findUserId));
        res.end();
      } else {
        res.writeHead(409, { "content-type": "application/json" });
        res.write(JSON.stringify({ message: "User Not Found" }));
        res.end();
      }

      // if (findUserId) {
      //   res.writeHead(409, { "content-type": "application/json" });
      //   res.write({ message: "User Found" });
      //   res.end();
      // } else {
      //   res.writeHead(409, { "content-type": "application/json" });
      //   res.write(JSON.stringify({ message: "User Not Found" }));
      //   res.end();
      // }
    });
  }
});

server.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
