import styles from "./imageList.module.css";
import { useState, useRef, useEffect } from "react";
import Spinner from "react-spinner-material";
import { ImageForm } from "../imageForm/ImageForm";
import { Carousel } from "../carousel/Carousel";
import { db } from "../../firebase.jsx";
import { toast } from "react-toastify";
import { doc, updateDoc ,collection, getDocs, addDoc, deleteDoc } from "firebase/firestore";
export const ImagesList = ({albumId, albumName, onBack }) => {

  //These state and functions are create just for your convience you can create modify or delete the state as per your requirement.
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchIntent, setSearchIntent] = useState(false);
  const searchInput = useRef();
  // async function
  const getImages = async () => {
     setLoading(true);
      try{
          const querySnapshot = await getDocs(collection(db, "photofolio", albumId,"images"));
          const data=querySnapshot.docs.map((doc) => ({
             id:doc.id,
             ...doc.data(),
           }));
           setImages(data);
         }catch(err){
           console.log(err);
           toast.error("Could not load images.");
         }
         finally{
           setLoading(false);
         }
  };

  useEffect(()=>{
    getImages();
  },[albumId]);

  const [addImageIntent, setAddImageIntent] = useState(false);
  const [imgLoading, setImgLoading] = useState(false);
  const [updateImageIntent, setUpdateImageIntent] = useState(false);
  const [activeImageIndex, setActiveImageIndex] = useState(null);
  const [activeHoverImageIndex, setActiveHoverImageIndex] = useState(null);
  const [searchText, setSearchText] = useState("");

  // function to handle toggle next image
 const handleNext = () => {
  setActiveImageIndex((prev) => (prev + 1) % filteredImages.length);
};

  // function to handle toggle previous image
 const handlePrev = () => {
  setActiveImageIndex((prev) => (prev - 1 + filteredImages.length) % filteredImages.length);
};
  // function to handle cancel  
 const handleCancel = () => {
  setActiveImageIndex(null);
};  
  // function to handle search functionality for image
  const handleSearchClick = () => {
  setSearchIntent(!searchIntent);
  setSearchText("");
};
  // function to handle search functionality for image
  const handleSearch = (e) => {
  setSearchText(e.target.value);
};

  // async functions
  const handleAdd = async ({ title, url }) => {
  setImgLoading(true);

  try {
    const ref = await addDoc(
      collection(db, "photofolio", albumId, "images"),
      { title, url }
    );
    setImages((prev) => [...prev, { id: ref.id, title, url }]);
    toast.success("Image added.");
    setAddImageIntent(false);

  } catch (err) {
    console.log(err);
    toast.error("Could not add image.");
  } finally {
    setImgLoading(false);
  }
};
  // function to handle update image
const handleUpdate = async ({ title, url }) => {
  setImgLoading(true);
  try {
    const imageRef = doc(db, "photofolio", albumId, "images", updateImageIntent.id);
    await updateDoc(imageRef, { title, url });

    setImages((prev) =>
      prev.map((img) =>
        img.id === updateImageIntent.id ? { ...img, title, url } : img
      )
    );
    toast.success("Image updated.");
    setUpdateImageIntent(false);
  } catch (err) {
    console.log(err);
    toast.error("Could not update image.");
  } finally {
    setImgLoading(false);
  }
};
  // function to handle delete image
  const handleDelete = async (e, id) => {
  e.stopPropagation();
  try {
    await deleteDoc(doc(db, "photofolio", albumId, "images", id));
    setImages((prev) => prev.filter((img) => img.id !== id));
    toast.success("Image deleted.");
  } catch (err) {
    console.log(err);
    toast.error("Could not delete image.");
  }
};

const filteredImages = images.filter((img) =>
  img.title.toLowerCase().includes(searchText.toLowerCase())
);
  if (!images.length && !searchInput.current?.value && !loading) {
    return (
      <>
        <div className={styles.top}>
          <span onClick={onBack}>
            <img src="/assets/back.png" alt="back" />
          </span>
          <h3>No images found in the album.</h3>
          <button
            className={`${addImageIntent && styles.active}`}
            onClick={() => setAddImageIntent(!addImageIntent)}
          >
            {!addImageIntent ? "Add image" : "Cancel"}
          </button>
        </div>
        {addImageIntent && (
          <ImageForm
            loading={imgLoading}
            onAdd={handleAdd}
            albumName={albumName}
          />
        )}
      </>
    );
  }
  return (
    <>
      {(addImageIntent || updateImageIntent) && (
        <ImageForm
          loading={imgLoading}
          onAdd={handleAdd}
          albumName={albumName}
          onUpdate={handleUpdate}
          updateIntent={updateImageIntent}
        />
      )}
      {(activeImageIndex || activeImageIndex === 0) && (
        <Carousel
          title={filteredImages[activeImageIndex].title}
          url={filteredImages[activeImageIndex].url}
          onNext={handleNext}
          onPrev={handlePrev}
          onCancel={handleCancel}
        />
      )}
      <div className={styles.top}>
        <span onClick={onBack}>
          <img src="/assets/back.png" alt="back" />
        </span>
        <h3>Images in {albumName}</h3>

        <div className={styles.search}>
          {searchIntent && (
            <input
              placeholder="Search..."
              onChange={handleSearch}
              ref={searchInput}
              autoFocus={true}
            />    
          )}
          <img
            onClick={handleSearchClick}
            src={!searchIntent ? "/assets/search.png" : "/assets/clear.png"}
            alt="clear"
          />
        </div>
        {updateImageIntent && (
          <button
            className={styles.active}
            onClick={() => setUpdateImageIntent(false)}
          >
            Cancel
          </button>
        )}
        {!updateImageIntent && (
          <button
            className={`${addImageIntent && styles.active}`}
            onClick={() => setAddImageIntent(!addImageIntent)}
          >
            {!addImageIntent ? "Add image" : "Cancel"}
          </button>
        )}
      </div>
      {loading && (
        <div className={styles.loader}>
          <Spinner color="#0077ff" />
        </div>
      )}
      {!loading && (
        <div className={styles.imageList}>
          {filteredImages.map((image, i) => (
            <div
              key={image.id}
              className={styles.image}
              onMouseOver={() => setActiveHoverImageIndex(i)}
              onMouseOut={() => setActiveHoverImageIndex(null)}
              onClick={() => setActiveImageIndex(i)}
            >
              <div
                className={`${styles.update} ${
                  activeHoverImageIndex === i && styles.active
                }`}
                onClick={(e) => {
                  e.stopPropagation();
                  setUpdateImageIntent(image);
                }}
              >
                <img src="/assets/edit.png" alt="update" />
              </div>
              <div
                className={`${styles.delete} ${
                  activeHoverImageIndex === i && styles.active
                }`}
                onClick={(e) => handleDelete(e, image.id)}
              >
              <img src="/assets/trash-bin.png" alt="delete" />
              </div>
              <img
                src={image.url}
                alt={image.title}
                onError={({ currentTarget }) => {
                  currentTarget.src = "/assets/warning.png";
                }}
              />
              <span>{image.title.substring(0, 20)}</span>
            </div>
          ))}
        </div>
      )}
    </>
  );
};
