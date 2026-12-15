const express = require('express');
const router = express.Router();
const {
  AddTask,
  GetAllTasks,
  GetTaskById,
  UpdateTask,
  DeleteTask,
} = require('../../controller/User/taskman.controller');
const verifyAndCheckAdmin = require('../../middleware/auth.middleware');


router.post('/add', AddTask);
// router.post('/add', verifyAndCheckAdmin, AddTask);
router.get('/all', GetAllTasks);
router.get('/:id', GetTaskById);
router.put('/update/:id', UpdateTask);
router.delete('/delete/:id', DeleteTask);

module.exports = router;