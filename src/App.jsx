import styles from "./App.module.css";

import "react-toastify/dist/ReactToastify.css";

// components imports
import { Navbar } from "./components/navbar/Navbar.jsx";
import { AlbumsList } from "./components/albumsList/AlbumsList.jsx";

// react toasts
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
// import { toast } from "react-toastify";

function App() {
  return (
    <div className={styles.App}>
     
      <Navbar />
      <div className={styles.content}>
        <ToastContainer position="top-right" autoClose={2500} />
        <AlbumsList />
      </div>
    </div>
  );
}

export default App;
