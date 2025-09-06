const bcrypt = require('bcrypt');

exports.login = (req, res) => {
  res.render('admin/login');
};

exports.authenticate = (req, res) => {
  const { username, password } = req.body;
  
  if (username === process.env.ADMIN_USERNAME && 
      bcrypt.compareSync(password, process.env.ADMIN_PASSWORD_HASH)) {
    req.session.isAuthenticated = true;
    res.redirect('/admin/products');
  } else {
    req.flash('error', 'Invalid credentials');
    res.redirect('/admin/login');
  }
};

exports.logout = (req, res) => {
  req.session.destroy();
  res.redirect('/admin/login');
};