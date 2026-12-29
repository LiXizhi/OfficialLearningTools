-- Executed only inside the disposable world created by this tab.
local G = MyCompany.Aries.Game
local B, EM, C = G.BlockEngine, G.EntityManager, System.Core.Color
local player = EM.GetPlayer()
local path = GameLogic.GetWorldDirectory()
if not (GameLogic.IsStarted and player and path == expected and path:match("/temp/LangWalk%w+/$")) then return {waiting=true} end
if System.options.servermode or System.options.isEducatePlatform or (GameLogic.WorldPlay and not GameLogic.WorldPlay.Allows("social")) then
    return {problem="此世界不允许市民互动"}
end
-- A newer script can be running on an older WASM engine. GetMode checks the
-- actual renderer attributes and model contract before we touch the shader.
local renderer, attributes
pcall(function()
    NPL.load("(gl)script/apps/Aries/Creator/Game/Tasks/RealWorld/RealWorld.lua")
    local rw=G.Tasks.RealWorld
    if rw and rw.Command and rw.GetMode then
        local mode,attr=rw.GetMode()
        if mode>=0 and attr then renderer,attributes=rw,attr end
    end
end)
local function setView(enabled)
    if renderer then pcall(renderer.Command,enabled and "auto" or "off") end
end
local function viewStatus()
    if not attributes then return {supported=false} end
    return {supported=true, mode=attributes:GetField("RealWorldMode",-1),
        models=attributes:GetField("RealWorldModels",-1), ready=attributes:GetField("RealWorldModelCount",0)}
end
setView(realWorld)
NPL.load("(gl)script/apps/Aries/Creator/Game/Tasks/SimCity/SimCity.lua")
NPL.load("(gl)script/apps/Aries/Creator/Game/Tasks/SocialNPC/Character.lua")
NPL.load("(gl)script/apps/Aries/Creator/Game/Entity/EntityNPC.lua")
local City = G.Tasks.SimCity
local Character = G.Tasks.SocialNPC.Character
local bx,by,bz = player:GetBlockPos()
local px,py,pz = player:GetPosition()
local scale = B.blocksize
local lesson = {path=path, actions={}, actors={}, seq=0, stop=1}
G.LanguageWalk = lesson
local accent = campus and "#a54338" or "#156c80"
local dark = campus and "#503d39" or "#213855"
local light = campus and "#f5dfb6" or "#f4f0df"
local wood = "#d19459"
local colors = {}
local function box(x,y,z,w,h,d,color)
    local id = color=="window" and 95 or 10
    colors[color] = colors[color] or (id==95 and 0 or C.convert32_16(C.ToValue(color)))
    for i=x,x+w-1 do for j=y,y+h-1 do for k=z,z+d-1 do
        B:SetBlock(bx+i,by+j,bz+k,id,colors[color])
    end end end
end
local function selectObject(key)
    lesson.seq=lesson.seq+1
    lesson.actions[#lesson.actions+1]={seq=lesson.seq, key=key}
    if #lesson.actions>10 then table.remove(lesson.actions,1) end
end
local function bind(entity,key)
    if not entity then return end
    entity.OnClick=function() selectObject(key) return true end
    entity.OnHit=function() selectObject(key) return true end
end
local function prop(kind,x,z,angle,key,h,opts)
    local e=City.SpawnProp(kind,opts or {active=true},px+x*scale,py+(h or .02),pz+z*scale,angle or 0)
    if key then bind(e,key) end
    return e
end
local function indoor(kind,...) return prop("indoor_"..kind,...) end
-- A pedestrian street. The central three blocks stay clear for the guide.
box(-7,-1,-15,54,1,31,campus and "#c0b699" or "#a5b2bc")
box(-7,-1,-3,54,1,7,campus and "#e2c69c" or "#e6e3d9")
for i=-5,45,3 do
    box(i,-1,0,2,1,1,campus and "#c69c70" or "#8bbcbc")
end
for _,side in ipairs({-1,1}) do
    for i=-7,43,10 do
        local y=campus and (6+i%3) or (14+i%13)
        local z=side>0 and 17 or -23
        box(i,0,z,9,y,7,side==1 and "#8c9eac" or "#b7b8b4")
        box(i,y,z,9,1,7,dark)
        for j=1,y-2,3 do
            for a=1,7,3 do box(i+a,j,side*17,2,2,1,campus and "#6c898a" or "#50809e") end
        end
    end
    for _,i in ipairs({-3,9,21,33,44}) do
        prop("tree",i,5.5*side,0,nil,nil,{species=campus and "ginkgo" or "camphor"})
        prop("planter",i,4.8*side)
    end
    for _,i in ipairs({1,12,25,37}) do prop("street_lamp",i,3.6*side) end
end
-- Finish the sight line with a clock tower or a skyline.
for i=-2,2 do
    local height=campus and (7-math.abs(i)) or (13+(i+1)^2)
    local wall=campus and "#e4b67e" or "#547488"
    box(51,0,i*10-4,5,height,9,wall)
    for y=1,height-2,3 do
        for z=-3,3,3 do box(51,y,i*10+z,1,2,2,campus and dark or "#93c4cd") end
    end
    box(50,height,i*10-5,7,1,11,dark)
    box(51,height+1,i*10-4,5,1,9,accent)
end
if campus then
    box(50,5,-2,6,8,5,"#be674c")
    box(49,9,-1,1,3,3,light)
    box(49,10,0,1,2,1,dark)
    box(49,10,-1,1,1,1,dark)
    for j=0,3 do box(49+j,13+j,j-3,8-2*j,1,7-2*j,dark) end
    -- Flowering cherries beside the exhibition entrance.
    for _,x in ipairs({8,21,33,46}) do
        for _,s in ipairs({-1,1}) do
            box(x,0,s*4,1,5,1,"#68474b")
            box(x-2,4,s*4-2,5,2,5,"#d56c7e")
            box(x-1,5,s*4-2,3,2,5,"#ef92a2")
            box(x-1,6,s*4-1,3,1,3,"#ffd0c0")
        end
    end
end
box(46,-1,-5,6,1,11,light)
for _,z in ipairs({-3,3}) do prop("tree",47,z) end
-- Open shop fronts, with inset stripes, sun shades and two large display panels.
local function room(x,s,paint)
    local z=s>0 and 4 or -14
    box(x-5,-1,z,11,1,11,light)
    box(x-5,0,s*14,11,5,1,paint)
    for _,dx in ipairs({-5,5}) do
        box(x+dx,0,z,1,1,11,paint)
        box(x+dx,1,z+1,1,3,9,"window")
        for _,j in ipairs({4,9,13}) do box(x+dx,0,j*s,1,5,1,dark) end
    end
    box(x-5,5,z,11,1,11,light)
    box(x-5,4,4*s,11,1,1,paint)
    for j=-4,4,2 do box(x+j,4,4*s,1,1,1,light) end
    if campus then
        box(x-5,5,z,11,1,11,dark)
        box(x-4,6,z+1,9,1,9,paint)
        box(x-3,7,z+2,7,1,7,dark)
    else
        box(x-5,6,z,11,4,11,"#668498")
        for j=-4,4,2 do box(x+j,6,4*s,1,4,1,"#98cbda") end
        box(x-5,10,z,11,1,11,dark)
    end
    indoor("houseplant",x+3.8,5*s)
    indoor("floor_lamp",x-3.9,6*s)
    indoor("rug",x,8*s)
end
for _,x in ipairs({3,15,27,39}) do
    room(x,1,accent)
    room(x,-1,(x==27 and "#805540" or wood))
end
local function screen(x,z)
    box(x-3,0,z,7,4,1,dark)
    box(x-2,1,z<0 and z+1 or z-1,5,2,1,"#fff4ce")
end
screen(3,12)
screen(39,12)
for _,x in ipairs({3,39}) do
    for _,dx in ipairs({-2,2}) do
        indoor("desk",x+dx,8,1.57,"board")
        indoor("chair",x+dx,6.8,1.57,"board")
    end
end
local function display(x,z,key,item)
    indoor("desk",x,z,1.57,key)
    indoor(item,x,z,1.57,key,.84)
end
if campus then
    for i=0,2 do
        local x=1+i*2
        indoor("bookcase",x,-9,1.57,"library")
        display(13+i*2,6,"photo"..(i+1),({"orrery","houseplant","desk_fan"})[i+1])
        display(25+i*2,-6,"clue"..(i+1),({"desk_fan","tea_tray","orrery"})[i+1])
        box(13+i*2,0,9,1,3,1,({"#40787a","#eeaa6f","#89946a"})[i+1])
    end
    -- Three framed miniature scenes, each facing the aisle.
    for n=1,3 do
        local x=7+n*4
        box(x-1,1,10,3,3,1,dark)
        box(x-1,1,9,3,3,1,({"#354563","#79c6ca","#ea985d"})[n])
        box(x-1,1,9,3,1,1,({"#5475a3","#82a449","#499aaa"})[n])
        box(x,2,9,1,1,1,({"#fff1b7","#456845","#ffdb7a"})[n])
    end
    indoor("sofa",15,-6,1.57,"parent")
    indoor("bookcase",27,7,1.57,"library")
    indoor("dining_table",39,-6,0,"review")
    prop("bench",22,7,1.57,"parent")
else
    local function workstation(x,z,key,device,finish)
        indoor("desk",x,z,0,key,nil,{finish=finish})
        indoor(device,x,z,0,key,.75,{active=true,open=true,finish="#445061"})
        indoor("office_chair",x,z-1,3.14,key,nil,{finish="#527878",armrests=true})
    end
    for i,device in ipairs({"printer","laptop","desk_fan"}) do
        workstation(2*i-1,-6,"desk",device,"#e7dfd1")
    end
    for i=-1,1 do
        indoor("bookcase",3+1.2*i,-13,0,"desk",nil,{books=true,finish="#527878"})
    end
    indoor("houseplant",6,-9,0,"desk",nil,{height=1.4})
    indoor("chalkboard",.4,-10,0,"desk")
    indoor("dining_table",15,6,0,"meeting")
    for i=-2,2,2 do indoor("chair",15+i,7,1.57,"meeting") end
    indoor("sofa",17,-6,0,"lounge",nil,{finish="#527878"})
    indoor("beanbag",12,-6,0,"games",nil,{finish="#e6ab47"})
    indoor("table_football",14,-6,0,"games")
    indoor("dining_table",13,10,0,"cafeteria")
    display(18,10,"coffeeArea","coffee_maker")
    box(15,0,-13,1,3,5,light)
    box(16,0,-9,2,3,1,light)
    indoor("sofa",18,-11,0,"nursing",nil,{finish="#ae5463"})
    indoor("houseplant",16.4,-11,0,"nursing")
    indoor("floor_lamp",19,-12,0,"nursing")
    for i=0,2 do indoor("counter",26+1.4*i,6,0,"coffee",nil,{finish="#527878"}) end
    indoor("coffee_maker",26,6,1.57,"coffee",.94,{finish="#445061",active=true,width=.4,height=.56,depth=.47})
    indoor("fridge",24,6,1.57,"coffee")
    indoor("coffee_table",30,6,0,"coffee")
    indoor("chair",30,5,3.14,"coffee")
    -- The café has a striped awning, a timber back bar and a window seat.
    for i=23,31 do
        box(i,4,3,1,1,3,i%2==0 and "#bc472a" or "#ffdf9d")
    end
    box(23,0,12,9,3,1,"#733e2c")
    box(24,2,11,7,1,1,"#dfa565")
    indoor("bookcase",24,10,1.57,nil,nil,{books=true})
    indoor("houseplant",29,9,0)
    indoor("sofa",30,8,3.14,"coffee",nil,{finish="#ae5463"})
    indoor("tea_tray",28,6,0,"coffee",.94)
    -- Low ceiling and tight partitions for the downtown rental.
    box(22,3,-13,10,1,9,"#977d66")
    box(25,0,-12,1,3,5,wood)
    box(29,0,-12,1,3,5,wood)
    for i,device in ipairs({"desk_fan","typewriter","printer","laptop"}) do
        workstation(24.5+1.65*(i-1),-6,"A",device,"#af8055")
    end
    -- A bright open floor and picture windows in the out-of-town office.
    box(35,1,-14,9,3,1,"window")
    box(35,-1,-13,9,1,9,"#c1dfdc")
    for _,x in ipairs({36,42}) do
        workstation(x,-8,"B","laptop","#e7dfd1")
        indoor("houseplant",x,-11,0,"B",nil,{height=1.4})
    end
    indoor("sofa",39,-6,0,"B",nil,{finish="#608db8"})
    indoor("coffee_table",39,-4.5,0,"B",nil,{books=true})
end
-- Citizens use the same SimCity person recipes and SocialNPC profiles as
-- WorldVisitors, with lesson-specific roles instead of its generic greeting.
local outfits={
    teacher=campus and {presentation="fem",hair="bun",top="jacket",topColor="#ac4140",accessory="glasses"}
        or {presentation="masc",hair="side_part",top="shirt",topColor="#17887c",skin="#bf835d"},
    student={presentation="fem",hair="ponytail",top="hoodie",topColor="#e7a438",accessory="backpack"},
    parent={presentation="masc",hair="short",top="coat",topColor="#536882",accessory="glasses"},
    curator={presentation="fem",hair="bob",top="shirt",topColor="#52775e",bottom="skirt"},
    Jenna={presentation="fem",hair="curly",top="shirt",topColor="#e2824a",bottom="jeans",skin="#97593d"},
    Jessica={presentation="fem",hair="bob",top="jacket",topColor="#665298",accessory="glasses",hairColor="#82432b"},
}
local function citizen(key,name,x,z,seed)
    local look=outfits[key]
    look.age,look.build="adult","average"
    look.skin,look.hairColor=look.skin or "#edb88e",look.hairColor or "#372926"
    look.bottom,look.bottomColor=look.bottom or "trousers","#273752"
    look.accessory=look.accessory or "none"
    local file,model=City.CityRecipes.GetModel("person",look,seed)
    assert(file,"Citizen model missing")
    local e=EM.EntityNPC:Create({bx=bx+x,by=by,bz=bz+z,item_id=30001,mainAssetPath=file,
        facing=3.14,scaling=model.scaling or 1,can_random_move=false,is_persistent=false,
        is_regional=false,bIsLocal=true,isServerEntity=false,worldCitizen=key})
    -- The selection pass makes RealWorld citizens translucent. Keep click
    -- picking, but leave these actors in the normal opaque render pass.
    e.CanHighlight=function() return false end
    e.socialProfile=Character.Profile(e)
    e.socialProfile.activities.life=false
    e.socialProfile.activities.ai=false
    e:Attach()
    e:SetDisplayName(name)
    e:ShowHeadOnDisplay(true)
    bind(e,key)
    lesson.actors[key]=e
    return e
end
local guide=citizen("teacher",campus and "先生" or "Alex",4,1,24)
if campus then
    citizen("student","葵",17,2,56)
    citizen("parent","田中",19,-3,31)
    citizen("curator","佐藤",27,-3,87)
else
    citizen("Jenna","Jenna",29,2,4)
    citizen("Jessica","Jessica",39,-2,16)
end
local target=4
local zones = {desk=1, library=1, meeting=2, lounge=2, games=2, cafeteria=2, coffeeArea=2, nursing=2, coffee=3, A=3, B=4,
    photo1=2,photo2=2,photo3=2,clue1=3,clue2=3,clue3=3,review=4,Jenna=3,Jessica=4,student=2,parent=2,curator=3}
local function zoneAt(x,z)
    local zone=1+math.floor((x-bx+3)/12)
    if zone<1 or zone>4 or math.abs(z-bz)>14 then return 0 end
    return zone
end
local function view(yaw,pitch)
    player:SetFacing(yaw)
    local cam=ParaCamera.GetAttributeObject()
    cam:SetField("CameraRotY",yaw)
    cam:SetField("CameraLiftupAngle",pitch)
end
local function faceCitizen(key)
    local actor=lesson.actors[key]
    if not actor then return end
    local x,y,z=actor:GetBlockPos()
    local ax,ay,az=player:GetBlockPos()
    local zone=zoneAt(x,z)
    if zone==0 or zone~=zoneAt(ax,az) then return end
    local side=z>=bz and 1 or -1
    player:SetBlockPos(x-1,by,z-side)
    actor:SetFacing(math.atan2(side,-1))
    -- The conversation sits to the right. Keep Jessica in view, too.
    if compact then view(-.785*side,.32)
    else view(key=="Jessica" and 1.04 or -.50*side,.19) end
end
-- Walk-up viewpoints on clear floor tiles, looking towards real props.
-- A camera move must never be reported as the learner selecting an item.
local shots={
    desk={2,-2,3,-6}, meeting={13,2,15,6}, lounge={16,-2,17,-6},
    games={13,-2,14,-6}, cafeteria={12,7,13,10}, coffeeArea={17,7,18,10},
    nursing={19,-8,18,-11}, coffee={26,3,27,6}, A={26,-2,27,-6}, B={38,-2,39,-7}
}
local function lookAt(key)
    if lesson.actors[key] then return faceCitizen(key) end
    local shot=shots[key]
    if campus or not shot then return end
    local x,_,z=player:GetBlockPos()
    if zones[key]~=zoneAt(x,z) then return end
    player:SetBlockPos(bx+shot[1],by,bz+shot[2])
    view(math.atan2(shot[2]-shot[4],shot[3]-shot[1])+(compact and 0 or .22),compact and .32 or .17)
end
function lesson.update(goal,speaker,active,jump,pick,modeChange,focus,narrow)
    compact=narrow
    if modeChange~=nil then setView(modeChange) end
    if goal then target=goal end
    if speaker and speaker~=lesson.speaker then
        for k,e in pairs(lesson.actors) do
            e:ShowHeadOnDisplay(true)
            if speaker==k then
                e:FaceTarget(player:GetPosition())
                e:Say("•••",1,true)
            elseif k==lesson.speaker then e:Say("",0,true) end
        end
        lesson.speaker=speaker
    end
    if jump then
        player:SetBlockPos(bx+target-4,by,bz)
        guide:SetBlockTarget(nil,nil,nil)
        guide:SetBlockPos(bx+target,by,bz+1)
        view(0,.09)
    end
    if focus then lookAt(focus) end
    local gx,gy,gz=guide:GetBlockPos()
    local x,y,z=player:GetBlockPos()
    if active and math.abs(x-gx)<9 and math.abs(z-gz)<8 and gx~=bx+target then
        local step=gx<bx+target and 1 or -1
        if guide:GetBlockPathWeight(gx+step,by,bz+1)>0 then
            guide:MoveTo(gx+step,by,bz+1)
        end
    elseif gx==bx+target then
        guide:SetFacing(math.atan2(gz-z,x-gx))
        if lesson.arrival~=target then
            lesson.arrival=target
            local signs=campus and {[4]="教室 ←",[15]="写真展 ←",[27]="→ 展示室",[38]="教室 ←"}
                or {[4]="→ Office",[15]="Meeting room ←",[27]="Café ←   → Office A",[38]="→ Office B"}
            guide:Say(signs[target],3,true)
        end
    end
    local zone=zoneAt(x,z)
    if pick and zones[pick]==zone and zone>0 then selectObject(pick) end
    local events=lesson.actions
    lesson.actions={}
    return {zone=zone,x=x-bx,z=z-bz,guide=gx-bx,events=events,session=path,display=viewStatus()}
end
-- Finish construction before handing the disposable world to the learner.
-- /mode only locks the editor shortcut when the current world is read-only.
System.World.readonly=true
cmd("/mode game")
local play=GameLogic.GetSceneContext()
if not play or GameLogic.GameMode:GetMode()~="game" or GameLogic.options.LockedGameMode~="game" then
    return {problem="无法锁定课堂游戏模式，请重新进入"}
end
-- PlayContext allows building with equipped items in some games. Here the
-- only click actions are on lesson entities. Both block tools use IsLockEdit.
play.IsLockEdit=function() return true end
player:SetBlockInRightHand(0,true)
cmd("/hide quickselectbar")
cmd("/hide tips")
cmd("/fps true")
cmd("/time 0")
-- Keep first-person movement, but don't turn as the pointer travels between
-- classroom controls and the canvas. Each lesson owns its engine iframe.
local camera=G.CameraController
if camera and camera.SetFPSMouseUIMode then
    camera.SetFPSMouseUIMode(true,"LanguageWalk")
    camera.OnFPSMouseTimer()
end
ParaCamera.GetAttributeObject():SetField("EnableMouseLeftDrag",true)
local state=viewStatus()
if state.supported and state.mode>0 and state.models==1 then faceCitizen("teacher") else view(0,.09) end
return {built=true, session=path}
