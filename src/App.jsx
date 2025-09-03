import { Toaster } from "react-hot-toast";
import { useRoutes } from "react-router-dom";
import routes from "./routes/routes";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min";
import "./assets/styles/styles.scss";

function App() {
  const content = useRoutes(routes);
  return (
    <>
      <div className="p-3">
        {content} <Toaster />
      </div>
    </>
  );
}

export default App;
