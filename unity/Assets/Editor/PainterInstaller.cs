using UnityEngine;
using UnityEditor;
using System;
using System.IO;
using System.Linq;
using System.Collections.Generic;

public class PainterModelImporter : AssetPostprocessor {
 void OnPreprocessModel(){if(!assetPath.StartsWith("Assets/Characters/Painter/Models/"))return;
  var m=(ModelImporter)assetImporter;m.globalScale=1;m.useFileScale=true;m.bakeAxisConversion=true;m.isReadable=true;
  m.importCameras=false;m.importLights=false;m.animationType=ModelImporterAnimationType.None;
  m.importNormals=ModelImporterNormals.Import;m.materialImportMode=ModelImporterMaterialImportMode.ImportStandard;
 }
}
public static class PainterInstaller {
 [Serializable]class Joint{public string name,parent;public float[] position;}
 [Serializable]class Definition{public float height;public Joint[] joints;}
 const string Base="Assets/Characters/Painter/";
 static readonly Dictionary<string,string> Palette=new Dictionary<string,string>{
  {"robe","#B9604D"},{"ivory","#F3E3C3"},{"trousers","#67677F"},{"boots","#45465A"},
  {"face","#A77964"},{"strap","#55556B"},{"bag","#A08A71"},{"bamboo","#C49B66"},
  {"ink","#363545"},{"bristles","#514550"}};
 public static void Configure(Day01Controller logic){
  PlayerSettings.bundleVersion="1.0.1";
  var motor=logic.GetComponent<PlanarPlayerMotor>();if(!motor)motor=logic.gameObject.AddComponent<PlanarPlayerMotor>();motor.layout=AssetDatabase.LoadAssetAtPath<TextAsset>("Assets/ArtDay01/layout.json");motor.Initialize(logic);
  Directory.CreateDirectory(Base+"Generated");AssetDatabase.Refresh();
  var importer=(ModelImporter)AssetImporter.GetAtPath(Base+"Models/CHR_PAINTER.fbx");if(importer&&!importer.isReadable){importer.isReadable=true;importer.SaveAndReimport();}
  var source=AssetDatabase.LoadAssetAtPath<GameObject>(Base+"Models/CHR_PAINTER.fbx");
  if(!source)throw new Exception("Painter FBX missing: run node source/prepare_painter.cjs");
  var materials=new Dictionary<string,Material>();
  foreach(var pair in Palette){
   string path=Base+"Generated/Painter_"+pair.Key+".mat";
   var mat=AssetDatabase.LoadAssetAtPath<Material>(path);
   if(!mat){mat=new Material(Shader.Find("Yanjing/ArtV6Surface"));AssetDatabase.CreateAsset(mat,path);}
   Color c;ColorUtility.TryParseHtmlString(pair.Value,out c);mat.color=c;
   mat.SetFloat("_InkOnly",pair.Key=="ink"?1:0);mat.SetFloat("_TintFloor",pair.Key=="ivory"?.94f:pair.Key=="robe"?.92f:.82f);
   mat.SetFloat("_PainterGarmentClip",pair.Key=="trousers"?1:0);
   EditorUtility.SetDirty(mat);materials[pair.Key]=mat;
  }
  string inkPath=Base+"Generated/Painter_LegInk.mat";var legInk=AssetDatabase.LoadAssetAtPath<Material>(inkPath);
  if(!legInk){legInk=new Material(materials["ink"]);AssetDatabase.CreateAsset(legInk,inkPath);}else legInk.CopyPropertiesFromMaterial(materials["ink"]);
  legInk.SetFloat("_PainterGarmentClip",1);EditorUtility.SetDirty(legInk);
  var importedRoot=new GameObject("Painter_Import_Only");
  var body=(GameObject)PrefabUtility.InstantiatePrefab(source);body.transform.SetParent(importedRoot.transform,false);
  foreach(var r in body.GetComponentsInChildren<Renderer>(true)){
   r.sharedMaterials=r.sharedMaterials.Select(m=>materials[Palette.Keys.First(k=>m.name.StartsWith("PAINTER_"+k))]).ToArray();
   if(r.name.StartsWith("Trouser_"))r.sharedMaterials=r.sharedMaterials.Select(m=>m==materials["ink"]?legInk:m).ToArray();
   r.shadowCastingMode=r.name.EndsWith("_Ink")||r.name=="Headcloth_Contour"?UnityEngine.Rendering.ShadowCastingMode.Off:UnityEngine.Rendering.ShadowCastingMode.On;
  }
  foreach(var c in body.GetComponentsInChildren<Collider>())UnityEngine.Object.DestroyImmediate(c);
  var bounds=body.GetComponentsInChildren<Renderer>().Select(r=>r.bounds).Aggregate((a,b)=>{a.Encapsulate(b);return a;});
  body.transform.localScale*=1.902f/bounds.size.y;
  var face=body.GetComponentsInChildren<Renderer>().First(r=>r.name=="Face_Plane");
  if(face.bounds.center.z<body.transform.position.z)body.transform.localRotation=Quaternion.Euler(0,180,0);
  bounds=body.GetComponentsInChildren<Renderer>().Select(r=>r.bounds).Aggregate((a,b)=>{a.Encapsulate(b);return a;});
  body.transform.localPosition+=Vector3.up*(.012f-bounds.min.y);
  // FBX conversion roots may contain rotated/scaled bone compensation. Bake the neutral
  // geometry into a clean metre-based Unity hierarchy from the same Blender definition.
  var definition=JsonUtility.FromJson<Definition>(File.ReadAllText(Base+"Models/definition.json"));
  var prefabRoot=new GameObject("Painter_Model");var canonical=new Dictionary<string,Transform>();
  foreach(var joint in definition.joints){var t=new GameObject(joint.name).transform;t.SetParent(joint.parent==""?prefabRoot.transform:canonical[joint.parent],false);
   var absolute=new Vector3(joint.position[0],joint.position[1],joint.position[2]);t.position=absolute;canonical[joint.name]=t;}
  Directory.CreateDirectory(Base+"Generated/Meshes");
  foreach(var filter in body.GetComponentsInChildren<MeshFilter>()){
   var parent=filter.transform.parent;while(parent&&!canonical.ContainsKey(parent.name))parent=parent.parent;if(!parent)throw new Exception("Painter mesh has no named joint: "+filter.name);
   var target=new GameObject(filter.name);target.transform.SetParent(canonical[parent.name],false);
   var convert=target.transform.worldToLocalMatrix*filter.transform.localToWorldMatrix;var original=filter.sharedMesh;
   var baked=new Mesh{name=filter.name};baked.vertices=original.vertices.Select(v=>convert.MultiplyPoint3x4(v)).ToArray();
   var normalMatrix=convert.inverse.transpose;baked.normals=original.normals.Select(n=>normalMatrix.MultiplyVector(n).normalized).ToArray();baked.subMeshCount=original.subMeshCount;
   for(int s=0;s<original.subMeshCount;s++){var indices=original.GetTriangles(s);if(convert.determinant<0)for(int i=0;i<indices.Length;i+=3){int value=indices[i+1];indices[i+1]=indices[i+2];indices[i+2]=value;}baked.SetTriangles(indices,s);}
   baked.RecalculateBounds();string meshPath=Base+"Generated/Meshes/"+filter.name+".asset";var saved=AssetDatabase.LoadAssetAtPath<Mesh>(meshPath);
   if(saved){EditorUtility.CopySerialized(baked,saved);UnityEngine.Object.DestroyImmediate(baked);EditorUtility.SetDirty(saved);}else{AssetDatabase.CreateAsset(baked,meshPath);saved=baked;}
   target.AddComponent<MeshFilter>().sharedMesh=saved;var renderer=target.AddComponent<MeshRenderer>();var oldRenderer=filter.GetComponent<Renderer>();renderer.sharedMaterials=oldRenderer.sharedMaterials;renderer.shadowCastingMode=oldRenderer.shadowCastingMode;
  }
  UnityEngine.Object.DestroyImmediate(importedRoot);
  var prefab=PrefabUtility.SaveAsPrefabAsset(prefabRoot,Base+"Generated/CHR_PAINTER.prefab");UnityEngine.Object.DestroyImmediate(prefabRoot);
  var old=logic.player.GetComponent<Renderer>();if(old)old.enabled=false;
  var host=new GameObject("Painter_Avatar");host.transform.SetParent(logic.player,false);
  host.transform.localPosition=new Vector3(0,-1,0);
  var scale=logic.player.lossyScale;host.transform.localScale=new Vector3(1/scale.x,1/scale.y,1/scale.z);
  var visual=(GameObject)PrefabUtility.InstantiatePrefab(prefab);visual.transform.SetParent(host.transform,false);
  var avatar=host.AddComponent<PainterAvatar>();avatar.logic=logic;avatar.model=visual.transform;
  logic.gameObject.AddComponent<WindowsParityAcceptance>();
  var nodes=visual.GetComponentsInChildren<Transform>().Count(t=>t.name.StartsWith("Painter_")&&t.name!="Painter_Model");
  if(nodes!=16||visual.GetComponentsInChildren<Collider>().Length!=0)throw new Exception("Invalid painter articulation or visual collider");
  Debug.Log("PAINTER_INSTALLED: 16 hierarchical joints; seven-head proportions; collider unchanged");
 }
}
