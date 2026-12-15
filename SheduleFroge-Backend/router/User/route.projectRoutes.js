const express = require('express');
const router = express.Router();
const {
  AddProject,
  GetAllProjects,
  GetProjectById,
  UpdateProject,
  DeleteProject,
} = require('../../controller/User/project.controller');
const verifyAndCheckAdmin = require('../../middleware/auth.middleware');


router.post('/add', AddProject);
// router.post('/add', verifyAndCheckAdmin, AddTask);
router.get('/all', GetAllProjects);
router.get('/:id', GetProjectById);
router.put('/update/:id', UpdateProject);
router.delete('/delete/:id', DeleteProject);

module.exports = router;