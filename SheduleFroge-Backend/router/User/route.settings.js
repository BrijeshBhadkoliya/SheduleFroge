const express = require('express');
const router = express.Router();
const {
  GetUserSettings,
  UpdateUserProfile,
  UpdateUserPassword,
  RegenerateProjectKey,
} = require('../../controller/User/settinguser.controller');
const verifyAndCheckAdmin = require('../../middleware/auth.middleware');

router.get('/:id', GetUserSettings);
// router.get('/:id', verifyAndCheckAdmin, GetUserSettings);
router.put('/profile/:id', UpdateUserProfile);
router.put('/password/:id', UpdateUserPassword);
router.post('/regenerate-key/:id', RegenerateProjectKey);

module.exports = router;