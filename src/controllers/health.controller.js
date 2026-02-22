export const healthCheck = (req, res) => {
  res.status(200).json({
    status: "success",
    message: "Logistics API is healthy 🚀",
    timestamp: new Date().toISOString()
  });
};