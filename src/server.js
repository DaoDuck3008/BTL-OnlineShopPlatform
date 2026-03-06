import app from "./app.js";
import env from "./config/env.config.js";
import db from "./models/index.js";

const PORT = env.PORT || 3000;

db.sequelize
  .authenticate()
  .then(() => {
    return db.sequelize.sync({ alter: false });
  })
  .then(() => {
    const server = app.listen(PORT, () => {
      console.log(`>>> Server đang chạy tại cổng ${PORT}`);
      console.log(`>>> http://localhost:${PORT}`);
    });

    // Handle graceful shutdown
    const shutdown = async () => {
      console.log("\n  Đang dừng server...");
      server.close(async () => {
        console.log("  Server đã dừng.");
        try {
          await db.sequelize.close();
          console.log("  Kết nối database đã đóng.");
          process.exit(0);
        } catch (err) {
          console.error("  Lỗi khi đóng kết nối database:", err);
          process.exit(1);
        }
      });
    };

    process.on("SIGINT", shutdown);
    process.on("SIGTERM", shutdown);
  })
  .catch((err) => {
    console.error("  Không thể đồng bộ database:", err.message);
    process.exit(1);
  });
