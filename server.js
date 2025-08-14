const { error } = require('console');
const express = require('express');
const app = express();
const PORT = 5050;
const mysql = require('mysql2');
const {v4: uuid} = require('uuid');
app.use(express.json());


const database = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'Backend8989',
    database: 'techHub',
    multipleStatements: true
});

database.connect((error)=>{
    if (error) {
        console.log('Error connecting to database', error.message);
        
    } else {
        console.log('successfully connected to database');
        
    }
});

database.query(`CREATE TABLE IF NOT EXISTs students(student_id VARCHAR(100) PRIMARY KEY , fullName VARCHAR(100) NOT NULL, stack ENUM("Frontend", "Backend", "Fullstack") NOT NULL, email VARCHAR(100) NOT NULL UNIQUE);  
    
    INSERT IGNORE INTO students(student_id, fullName, stack, email)
    
    VALUES (uuid(), 'Adigun felix', 'Backend', 'tfelix@gmail.com'), 
    (uuid(), 'olamide mathew', 'Frontend', 'matho@gmail.com'), 
    (uuid(), 'james aludo', 'fullstack', 'jim@gmail.com'),
    (uuid(), 'alabi aludo', 'fullstack', 'alam@gmail.com'), 
    (uuid(), 'tolu smith', 'frontend', 'tolu@gmail.com') ;`, (error)=>{
    if (error) {
        console.log('Error creating Table', error.message);
        
    }else{
        console.log('Table created or already exists');
        
    }
});

database.query(`
  CREATE TABLE IF NOT EXISTS scores (
    score_id VARCHAR(100) PRIMARY KEY NOT NULL,
    student_id VARCHAR(100) NOT NULL UNIQUE,
    punctuality_score INT NOT NULL,
    assignment_score INT NOT NULL,
    total_score INT,
    FOREIGN KEY (student_id) REFERENCES students(student_id)
  );

  INSERT IGNORE INTO scores (score_id, student_id, punctuality_score, assignment_score, total_score) VALUES
  (UUID(), 'd995ae38-793a-11f0-bb7d-8c04ba0e4598', 8, 9, 17),
  (UUID(), 'd995e069-793a-11f0-bb7d-8c04ba0e4598', 7, 8, 15),
  (UUID(), 'd995e31f-793a-11f0-bb7d-8c04ba0e4598', 10, 9, 19);
`, (error) => {
  if (error) {
    console.log('Error creating Table:', error.message);
  } else {
    console.log('Table created and successfully');
  }
});



//upload
app.post('/students', (req, res) => {
    const { fullName, stack, email, punctuality_score = 0, assignment_score = 0 } = req.body;
    const student_id = uuid();
    const total_score = punctuality_score + assignment_score;
    const score_id = uuid();

   
    database.query(
        `INSERT INTO students(student_id, fullName, stack, email) VALUES(?, ?, ?, ?)`,
        [student_id, fullName, stack, email],
        (error, result) => {
            if (error) {
                console.log('Error inserting student:', error.message);
                return res.status(500).json({ error: error.message });
            }

            
            database.query(
                `INSERT INTO scores(score_id, student_id, punctuality_score, assignment_score, total_score) VALUES (?, ?, ?, ?, ?)`,
                [score_id, student_id, punctuality_score, assignment_score, total_score],
                (error, Result) => {
                    if (error) {
                        console.log('Error inserting score:', error.message);
                       
                        return res.status(500).json({ error: error.message });
                    }

                    res.status(201).json({
                        message: 'Student and score inserted successfully',
                        student: { student_id, fullName, stack, email },
                        score: { score_id, punctuality_score, assignment_score, total_score }
                    });
                }
            );
        }
    );
});


//update
app.put('/students/:id', (req, res) => {
    const student_id = req.params.id;
    const { fullName, stack, email } = req.body;

    database.query(
        'UPDATE students SET fullName = ?, stack = ?, email = ? WHERE student_id = ?',
        [fullName, stack, email, student_id],
        (error, result) => {
            if (error) return res.status(500).json({ error: error.message });
            if (result.affectedRows === 0) return res.status(404).json({ message: 'Student not found' });
            res.json({ message: 'Student updated successfully' });
        }
    );
});




//view all
app.get('/students', (req, res) => {
    database.query(`SELECT * FROM students, scores;`, (error, results) => {
        if (error) {
            return res.status(500).json({ error: error.message });
        }
        res.status(200).json({
            data: 'All students', results
        });
    });
});

//delete
app.delete('/students/:student_id', (req, res) => {
    const { student_id } = req.params;

    
    database.query('DELETE FROM scores WHERE student_id = ?', [student_id], (error, result) => {
        if (error) {
            return res.status(500).json({ error: 'Error deleting score: ' + error.message });
        }

        
        database.query('DELETE FROM students WHERE student_id = ?', [student_id], (error, result) => {
            if (error) {
                return res.status(500).json({ error: 'Error deleting student: ' + error.message });
            }

            if (studentResult.affectedRows === 0) {
                return res.status(404).json({ message: 'Student not found' });
            }

            res.json({
                message: 'Student and  score deleted successfully',
                deletedStudent: student_id
            });
        });
    });
});


app.get('/student-scores', (req, res) => {
        database.query(`
        SELECT 
            students.student_id,
            students.fullName,
            students.stack,
            students.email,
            scores.score_id,
            scores.punctuality_score,
            scores.assignment_score,
            scores.total_score
        FROM students
        JOIN scores ON students.student_id = scores.student_id;
    `, (error, results) => {
        if (error) {
            return res.status(500).json({ error: error.message });
        }
        res.status(200).json({
            data: 'ALL students',results});
    });
});







app.listen(PORT, ()=>{
    console.log(`server is listening on PORT: ${PORT}`);
    
});