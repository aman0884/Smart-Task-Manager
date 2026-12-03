const express = require('express');
const bodyParser = require('body-parser');
const path = require('path');
const fs= require("fs")
// const cors = require("cors");   // Import the cors module-let request come from other origins or domains

const app=express();
app.use(express.static(__dirname));
app.use(bodyParser.json());
// app.use(cors());


// console.log("Working directory:", process.cwd());
function findIndex(arr, id) {
  for (let i = 0; i < arr.length; i++) {
    if (arr[i].id === id) return i;
  }
  return -1;
}

function removeAtIndex(arr, index) {
  let newArray = [];
  for (let i = 0; i < arr.length; i++) {
    if (i !== index) newArray.push(arr[i]);
  }
  return newArray;
}

app.get('/todos', (req, res) => {
    fs.readFile("todos.json","utf8",(err,data)=>{
        if(err) throw err;
        res.send(JSON.parse(data));
    })
});

app.get('/todos/:id', (req, res) => {
  fs.readFile("todos.json", "utf8", (err, data) => {
    if (err) throw err;
    const todos = JSON.parse(data);
    const todoIndex = findIndex(todos, parseInt(req.params.id));
    if (todoIndex === -1) {
      res.status(404).send();
    } else {
      res.json(todos[todoIndex]);
    }
  });
});

app.post('/todos',(req,res)=>{
    
     //console.log("BODY:", req.body);
    const newTodo={
        id: Math.floor(Math.random()*100),
        title: req.body.title,
        description: req.body.description
    };
    fs.readFile("todos.json","utf8",(err,data)=>{
        if(err) throw err;
        const todos=JSON.parse(data);
        todos.push(newTodo);
        fs.writeFile("todos.json",JSON.stringify(todos),(err)=>{
            if(err) throw err;
            res.json(newTodo);
        });
    });
    
  });

  app.put('/todos/:id', (req, res) => {
  fs.readFile("todos.json", "utf8", (err, data) => {
    if (err) throw err;
    const todos = JSON.parse(data);
    const todoIndex = findIndex(todos, parseInt(req.params.id));
    if (todoIndex === -1) {
      res.status(404).send();
    } else {
      const updatedTodo = {
        id: todos[todoIndex].id,
        title: req.body.title,
        description: req.body.description
      };
      todos[todoIndex] = updatedTodo;
      fs.writeFile("todos.json", JSON.stringify(todos), (err) => {
        if (err) throw err;
        res.status(200).json(updatedTodo);
      });
    }
  });
});


app.delete('/todos/:id', (req, res) => {

  fs.readFile("todos.json", "utf8", (err, data) => {
    if (err) throw err;
    let todos = JSON.parse(data);
    const todoIndex = findIndex(todos, parseInt(req.params.id));
    if (todoIndex === -1) {
      res.status(404).send();
    } else {
      todos = removeAtIndex(todos, todoIndex);
      fs.writeFile("todos.json", JSON.stringify(todos), (err) => {
        if (err) throw err;
        res.status(200).send();
      });
    }
  });
});

app.get('/', (req, res) => {                               //resolving cors error by sending the index.html file from the server instead of fetching it from the client side
  res.sendFile(path.join(__dirname, '/index.html'));
});

app.use((req, res, next) => {              //for all other routes that are not defined, this middleware will be called
  res.status(404).send();
});

app.listen(3000);

