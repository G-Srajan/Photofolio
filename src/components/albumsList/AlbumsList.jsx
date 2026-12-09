import { useState, useEffect } from "react";
import {db} from '../../firebase.jsx';
import { collection, getDocs, addDoc } from "firebase/firestore";
import { AlbumForm } from "../albumForm/AlbumForm.jsx";
import { ImagesList } from "../imagesList/ImagesList.jsx";
import Spinner from "react-spinner-material";
import { toast } from "react-toastify";
import styles from "./albumsList.module.css";


export const AlbumsList = () => {
  //These state are create just for your convience you can create modify or delete the state as per your requirement.

  const [albums, setAlbums] = useState([]);
  const [loading, setLoading] = useState(true);
  const [albumAddLoading, setAlbumAddLoading] = useState(false);
  const [selectedAlbum, setSelectedAlbum] = useState(null);
  const [addAlbumIntent, setAddAlbumIntent] = useState(false);
 
  // create function to get all the album from the firebase.
  // create function to handle adding of the album
  const getAll=async()=>{
    setLoading(true);
    try{
     const querySnapshot = await getDocs(collection(db, "photofolio"));
     const data=querySnapshot.docs.map((doc) => ({
        id:doc.id,
        ...doc.data(),
      }));

       console.log("Albums data:", data);
      setAlbums(data);
     
    }catch(err){
      console.log(err);
      toast.error("Could not load albums.");
    }
    finally{
      setLoading(false);
    }
  }

  const handleAdd = async (name) => {
  setAlbumAddLoading(true);
  try {
    const docRef = await addDoc(collection(db, "photofolio"), { name });
    // update the UI immediately without refetching
    setAlbums((prev) => [...prev, { id: docRef.id, name }]);
    toast.success("Album created.");
    setAddAlbumIntent(false);
  } catch (err) {
    console.log(err);
    toast.error("Could not create album.");
  } finally {
    setAlbumAddLoading(false);
  }
};


  useEffect(()=>{
    getAll();
  },[])

  if(selectedAlbum)
  {
    return(
      
      <ImagesList
       albumId={selectedAlbum.id}
      albumName={selectedAlbum.name}
      onBack={() => setSelectedAlbum(null)}
      />
      
    )
  }
 

  return (
  <>
    <div className={styles.top}>
      <h3>Your albums</h3>
      <button
        className={addAlbumIntent ? styles.active : ""}
        onClick={() => setAddAlbumIntent(!addAlbumIntent)}
      >
        {addAlbumIntent ? "Cancel" : "Add album"}
      </button>
    </div>

    {addAlbumIntent && (
      <AlbumForm loading={albumAddLoading} onAdd={handleAdd} />
    )}

    {loading ? (
      <div className={styles.loader}>
        <Spinner color="#0077ff" />
      </div>
    ) : albums.length === 0 ? (
      <p>No albums found.</p>
    ) : (
      <div className={styles.albumsList}>
        {albums.map((album) => (
          <div
            className={styles.album}
            key={album.id}
            onClick={() => setSelectedAlbum(album)}
          >
            <img src="/assets/photos.png" alt="images" />
            <span>{album.name}</span>
          </div>
        ))}
      </div>
    )}
  </>
);
};
