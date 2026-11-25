using UnityEngine;
using System;

// Camera-registered matte paintings. The playable foreground keeps its real 3D geometry.
[ExecuteAlways]
public class PaintedBackdropController:MonoBehaviour {
 public Camera[] cameras;
 public Texture2D[] plates;
 public Renderer backdrop;
 public int ActivePlate {get;private set;}=-1;
 public bool Ready=>plates!=null&&plates.Length==3&&Array.TrueForAll(plates,t=>t!=null);
 void OnEnable(){Camera.onPreCull+=ApplyCamera;}
 void OnDisable(){Camera.onPreCull-=ApplyCamera;}
 public void ApplyCamera(Camera camera){
  if(!backdrop||cameras==null)return;
  int index=Array.IndexOf(cameras,camera);if(index<0)return;
  ActivePlate=index<3?index:-1;bool visible=Ready&&ActivePlate>=0;
  backdrop.gameObject.SetActive(visible);if(!visible)return;
  Texture2D image=plates[index];var t=backdrop.transform;
  t.position=camera.transform.position+camera.transform.forward*(camera.farClipPlane*.8f);t.rotation=camera.transform.rotation;
  t.localScale=new Vector3(camera.orthographicSize*2*camera.aspect,camera.orthographicSize*2,1);
  backdrop.sharedMaterial.mainTexture=image;backdrop.sharedMaterial.SetFloat("_Ratio",camera.aspect/((float)image.width/image.height));
 }
}
