import styles from "./albumForm.module.css";
import { useRef } from "react";
import { toast } from 'react-toastify';

export const AlbumForm = ({ loading, onAdd }) => {
  const albumNameInput = useRef();
  // function  to handle the clearing of the form

  const handleClear = () => {
    if (albumNameInput.current) albumNameInput.current.value = "";
  };

  // function to handle the form submit
  const handleSubmit = async (e) => {
    e.preventDefault();
    const name = albumNameInput.current.value.trim();
    if (!name) {
      toast.warn("Please fill in all the fields.");
      return;
    }
    await onAdd(name);
    handleClear();

  };

  return (
    <div className={styles.albumForm}>
      <span>Create an album</span>
      <form onSubmit={handleSubmit}>
        <input required placeholder="Album Name" ref={albumNameInput} />
        <button type="button" onClick={handleClear} disabled={loading}>
          Clear
        </button>
        <button disabled={loading}>Create</button>
      </form>
    </div>
  );
};









