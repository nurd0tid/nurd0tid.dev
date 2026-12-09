---
date: 2022-06-13
title: A REST API with Node, Express, and MySQL
shortTitle: REST API with Node and MySQL
template: post
thumbnail: "../thumbnails/api-nodejs.png"
slug: membuat-restful-api-node-js-express-mysql-crud
description: A 2022 note on a CRUD API with Node.js, Express, and MySQL. The libraries have moved. The order of the request has not.
categories:
  - Notes
tags:
  - node
dated: true
comments_off: true
---

This is the first post I wrote for this site, in June 2022, while I was also recording it for YouTube. I have translated it and left the code as I wrote it. The packages are old. I would not start a new API this way now. The sequence is still the one I use: one route, one query, a status code, a JSON body.

You need Node.js, a way to send HTTP requests, and a local MySQL database.

## Project

```bash
npm init
npm install express mysql body-parser
```

`express` is the router. `mysql` runs the queries. `body-parser` reads a JSON body. Current Express can do that last part with `express.json()`, which is what I use now.

The example database is `api_nodejs`, with a table named `identitas`.

```sql
CREATE TABLE `identitas` (
  `id` int(11) NOT NULL,
  `nama` varchar(255) NOT NULL,
  `about` text NOT NULL,
  `phone` varchar(13) NOT NULL,
  `email` varchar(150) NOT NULL,
  `alamat` text NOT NULL
);
```

`id` should have been a primary key. The 2022 script didn't say so. Add `PRIMARY KEY` and `AUTO_INCREMENT` if you actually run this.

The connection lived in `config/database.js`. Fill in your own host and credentials. Don't commit them.

```javascript
const mysql = require("mysql");

const koneksi = mysql.createConnection({
  host: "localhost",
  user: "your_user",
  password: "your_password",
  database: "api_nodejs",
  multipleStatements: true,
});

koneksi.connect((err) => {
  if (err) throw err;
  console.log("MySQL Connected...");
});

module.exports = koneksi;
```

And `app.js`.

```javascript
const express = require("express");
const bodyParser = require("body-parser");
const koneksi = require("./config/database");
const app = express();
const PORT = process.env.PORT || 5000;

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: false }));

app.listen(PORT, () => console.log(`Server running at port: ${PORT}`));
```

## Create

```javascript
app.post("/api/identitas", (req, res) => {
  const data = { ...req.body };
  const querySql = "INSERT INTO identitas SET ?";

  koneksi.query(querySql, data, (err, rows, field) => {
    if (err) {
      return res
        .status(500)
        .json({ message: "Failed to insert.", error: err });
    }

    res.status(201).json({ success: true, message: "Inserted." });
  });
});
```

Start it with `node app.js`. A body that matches the columns:

```json
{
  "nama": "Example",
  "about": "Web developer",
  "phone": "0800000000",
  "email": "example@example.com",
  "alamat": "Jakarta"
}
```

POST that JSON. A 201 means the row is in the table. Spreading `req.body` straight into the query is the part I would not repeat. Name the fields you accept.

## Read

```javascript
app.get("/api/identitas", (req, res) => {
  const querySql = "SELECT * FROM identitas";

  koneksi.query(querySql, (err, rows, field) => {
    if (err) {
      return res.status(500).json({ message: "Query failed.", error: err });
    }

    res.status(200).json({ success: true, data: rows });
  });
});
```

Restart the process after you save. Express in 2022 did not reload itself. GET returns every row. There is no pagination. That was acceptable for a local table and a bad default the moment the table grew.

## Update

```javascript
app.put("/api/identitas/:id", (req, res) => {
  const data = { ...req.body };
  const querySearch = "SELECT * FROM identitas WHERE id = ?";
  const queryUpdate = "UPDATE identitas SET ? WHERE id = ?";

  koneksi.query(querySearch, req.params.id, (err, rows, field) => {
    if (err) {
      return res.status(500).json({ message: "Query failed.", error: err });
    }

    if (rows.length) {
      koneksi.query(queryUpdate, [data, req.params.id], (err, rows, field) => {
        if (err) {
          return res
            .status(500)
            .json({ message: "Update failed.", error: err });
        }

        res.status(200).json({ success: true, message: "Updated." });
      });
    } else {
      return res.status(404).json({ message: "Not found.", success: false });
    }
  });
});
```

PUT, with the id in the path. The handler looks the row up first so a missing id is a 404 instead of a silent update of zero rows.

## Delete

```javascript
app.delete("/api/identitas/:id", (req, res) => {
  const querySearch = "SELECT * FROM identitas WHERE id = ?";
  const queryDelete = "DELETE FROM identitas WHERE id = ?";

  koneksi.query(querySearch, req.params.id, (err, rows, field) => {
    if (err) {
      return res.status(500).json({ message: "Query failed.", error: err });
    }

    if (rows.length) {
      koneksi.query(queryDelete, req.params.id, (err, rows, field) => {
        if (err) {
          return res
            .status(500)
            .json({ message: "Delete failed.", error: err });
        }

        res.status(200).json({ success: true, message: "Deleted." });
      });
    } else {
      return res.status(404).json({ message: "Not found.", success: false });
    }
  });
});
```

The follow-up I promised, splitting this file into a model and a controller, never got written here. The useful part survived without it. One query, a status, a body the client can branch on. I still write that down before the handler. The current version of the habit is [I write the API contract before the handler](/the-api-contract).
