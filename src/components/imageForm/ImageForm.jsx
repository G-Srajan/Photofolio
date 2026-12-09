import styles from "./imageForm.module.css";
import { useEffect, useRef } from "react";
import { toast } from "react-toastify";

export const ImageForm = ({loading, onAdd, albumName, onUpdate, updateIntent}) => {
  //These state are create just for your convience you can create modify or delete the state as per your requirement.

  const imageTitleInput = useRef();
  const imageUrlInput = useRef();
  // function to handle image form submit
  const handleSubmit = async(e) => {
   e.preventDefault();
    const title = imageTitleInput.current.value.trim();
    const url = imageUrlInput.current.value.trim();
   if(!title || !url){
      toast.warn("Please fill in all the fields.");
   return;
   }

  if (updateIntent) {
    await onUpdate({ title, url });
  } else {
    await onAdd({ title, url });
  }
  handleClear();
   
  };
// function to thandle clearing the form

const handleClear = () => {
  if (imageTitleInput.current) imageTitleInput.current.value = "";
  if (imageUrlInput.current) imageUrlInput.current.value = "";
};
  
  // function to prefill the value of the form input 
  const handleDefaultValues = () => {
   if (updateIntent) {
    imageTitleInput.current.value = updateIntent.title;
    imageUrlInput.current.value = updateIntent.url;
  }
  };

  useEffect(() => {
   handleDefaultValues();
}, [updateIntent]);

  return (

    <div className={styles.imageForm}>
      <span>
        {!updateIntent
          ? `Add image to ${albumName}`
          : `Update image ${updateIntent.title}`}
      </span>

      <form onSubmit={handleSubmit}>
        <input required placeholder="Title" ref={imageTitleInput} />
        <input required placeholder="Image URL" ref={imageUrlInput} />
        <div className={styles.actions}>
          <button type="button" onClick={handleClear} disabled={loading}>
            Clear
          </button>
          <button disabled={loading}>{updateIntent ? "Update" : "Add"}</button>
        </div>
      </form>
    </div>
  );
};
