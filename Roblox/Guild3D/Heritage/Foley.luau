-- Short effects only. A single stereo output, with limited polyphony.
local group=Instance.new("Folder")
group.Name="ShopFoley"
group.Parent=game:GetService("SoundService")
local out=Instance.new("AudioDeviceOutput")
out.Parent=group
local clips={
 latch={9120873624,.23,1.42}, wood={9120885468,.22,1.42},
 air={96135146979061,.20,1.2}, paper={9117233449,.17,1.53},
 glint={120214050697813,.18,1.16}, coin={6787582810,.18,1.12},
}
for name,clip in clips do
 local pool={}
 for i=1,(name=="coin" and 4 or 2) do
  local sound=Instance.new("AudioPlayer")
  sound.Name=name
  sound.Asset="rbxassetid://"..clip[1]
  sound.Volume=clip[2]
  sound.Parent=group
  local wire=Instance.new("Wire")
  wire.SourceInstance=sound wire.TargetInstance=out wire.Parent=sound
  table.insert(pool,sound)
 end
 clip.pool=pool clip.cursor=0
end
return function(name,pitch)
 local clip=clips[name]
 clip.cursor=clip.cursor%#clip.pool+1
 local s=clip.pool[clip.cursor]
 if not s.IsReady then return end
 s.Volume=clip[2]
 s.PlaybackSpeed=clip[3]*(pitch or 1)
 s.TimePosition=0
 s:Play()
 local span=({air=.38,latch=.48,paper=.59,wood=.28,glint=.85})[name]
 if span then
  task.delay(span,function()
   if s.IsPlaying and s.TimePosition>=span*.88 then
    game:GetService("TweenService"):Create(s,TweenInfo.new(.1),{Volume=0}):Play()
   end
  end)
 end
end