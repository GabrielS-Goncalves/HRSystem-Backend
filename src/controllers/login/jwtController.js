export const verifyTokenJWT = (req, res) => {
  res.json({
    authenticated: true
  });
};
