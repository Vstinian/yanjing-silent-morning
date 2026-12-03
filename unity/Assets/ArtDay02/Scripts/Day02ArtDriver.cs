using UnityEngine;
using System;
using System.Collections.Generic;

// Visual feedback only: the Day01 controller retains collision, route and completion ownership.
[Serializable] public class ArtCameraCutaway {public GameObject visual; public int visibleMask=15;}
public class Day02ArtDriver : MonoBehaviour {
 public Day01Controller logic;
 public Transform windRotor, windFlag, bellPivot, towerBell, lionVisual, cubLogical;
 public Transform[] alwaysOpenHinges, courtHinges;
 public GameObject[] finalCameraCutaway;
 public ArtCameraCutaway[] cameraCutaways;
 public Renderer[] artRenderers;
 readonly Dictionary<Transform,Quaternion> rest=new Dictionary<Transform,Quaternion>();
 [SerializeField] Transform[] restNodes; [SerializeField] Quaternion[] restRotations;
 float bellStart=-1,towerStart=-1,cubClock;
 Vector3 cubOrigin,lionPrevious; bool priorBell,priorFinished,ready;
 void Start(){Initialize();}
 public void Initialize(){if(ready||!logic)return;if(restNodes!=null&&restRotations!=null)for(int i=0;i<Mathf.Min(restNodes.Length,restRotations.Length);i++)if(restNodes[i])rest[restNodes[i]]=restRotations[i];Cache(windRotor);Cache(windFlag);Cache(bellPivot);Cache(towerBell);foreach(var t in alwaysOpenHinges)Cache(t);foreach(var t in courtHinges)Cache(t);if(restNodes==null||restNodes.Length==0){restNodes=new List<Transform>(rest.Keys).ToArray();restRotations=new List<Quaternion>(rest.Values).ToArray();}if(cubLogical)cubOrigin=cubLogical.position;if(lionVisual)lionPrevious=lionVisual.position;ready=true;}
 void Cache(Transform t){if(t&&!rest.ContainsKey(t))rest[t]=t.localRotation;}
 void Rotate(Transform t,Vector3 worldAxis,float angle){if(t&&rest.ContainsKey(t)){Vector3 parentAxis=t.parent?t.parent.InverseTransformDirection(worldAxis):worldAxis;t.localRotation=Quaternion.AngleAxis(angle,parentAxis)*rest[t];}}
 void LateUpdate(){Apply(Time.time,Time.deltaTime);}
 public void Apply(float time,float dt){Initialize();if(!logic||!ready)return;
  if(logic.bellAwake&&!priorBell)bellStart=time;if(logic.finished&&!priorFinished)towerStart=time;priorBell=logic.bellAwake;priorFinished=logic.finished;
  Rotate(windRotor,Vector3.forward,logic.windAwake?time*60:0);Rotate(windFlag,Vector3.up,logic.windAwake?Mathf.Sin(time*2)*4:0);
  float age=bellStart<0?100:time-bellStart;Rotate(bellPivot,Vector3.right,age<5?Mathf.Sin(age*6)*8*Mathf.Exp(-age*.6f):0);
  float endAge=towerStart<0?100:time-towerStart;Rotate(towerBell,Vector3.right,endAge<6?Mathf.Sin(endAge*4)*6*Mathf.Exp(-endAge*.5f):0);
  // FBX local handedness is reflected relative to the GLB; world yaw has the
  // opposite sign so the native open leaves occupy the same geometry/solids.
  for(int i=0;i<alwaysOpenHinges.Length;i++)Rotate(alwaysOpenHinges[i],Vector3.up,i%2==0?90:-90);
  for(int i=0;i<courtHinges.Length;i++)Rotate(courtHinges[i],Vector3.up,logic.windAwake&&logic.bellAwake?(i%2==0?90:-90):0);
  if(cameraCutaways!=null&&cameraCutaways.Length>0){foreach(var c in cameraCutaways)if(c.visual)c.visual.SetActive((c.visibleMask&(1<<logic.ActiveCameraIndex))!=0);}
  else foreach(var o in finalCameraCutaway)if(o)o.SetActive(logic.ActiveCameraIndex!=2);
  if(cubLogical&&logic.ActiveCameraIndex==1){cubClock+=dt;float phase=cubClock%12;float x=phase<4?phase/4*4.1f:phase<7?4.1f:phase<11?4.1f*(11-phase)/4:0;cubLogical.position=cubOrigin+Vector3.right*x;}
  if(lionVisual){Vector3 delta=lionVisual.position-lionPrevious;delta.y=0;if(delta.sqrMagnitude>.000001f)lionVisual.rotation=Quaternion.Slerp(lionVisual.rotation,Quaternion.LookRotation(delta),Mathf.Clamp01(dt*8));lionPrevious=lionVisual.position;}
 }
}
