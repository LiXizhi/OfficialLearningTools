-- 云上邮局 · 右键编辑这个代码方块，给来访的朋友设计自己的规则。
local seconds = 5       -- 穿过金环后，水幕打开几秒？
local ringZ = 45        -- 可把金环搬到更近的位置，记得同步这里的坐标
local height = 8        -- 滑翔拱线高度
local X,Y,Z = 19200,128,19200
local delivered,inside,opened = false,false,0
local landed = false
local stamps = 0
local found = {}
local function stamp(key, text)
    if not found[key] then
        found[key]=true
        stamps=stamps+1
        tip(text.."  ·  "..stamps.." / 3",4)
    end
end
becomeAgent("@p")
cmd("/renderdist -full 192")
cmd("/fog -fogend 190")
cmd("/fog -fogstart 140")
local sx,sy,sz=getPlayerPos()
if math.abs(sx-X+10)<=4 and sz>Z+90 then
    camera(9,-4,90)
    turnTo(90)
end
tip("向前走上栈桥尽头的金色踏板，飞到鲸背上。",6)
local function glide()
    tip("顺着金环，飞向钟楼！", 3)
    for i=1,120 do
        local t=i/120
        setPos(X-9.5,Y-9+28*t+height*math.sin(t*3.14159),Z+98.5-81*t)
        wait(0.033)
    end
    camera(8,14,90)
    landed=true
    tip("沿金线左转，走下钟楼的旋梯。",5)
end
local water = {}
for i=17,21 do
    for j=1,6 do
        local id,color=getBlock(X+i,Y+j,Z+29)
        if id==10 then water[#water+1]={i,j,color} end
    end
end
local function gate(open)
    for _,v in ipairs(water) do
        local x,y,z=X+v[1],Y+v[2],Z+29
        local id,color=getBlock(x,y,z)
        if open and id==10 and color==v[3] then setBlock(x,y,z,0)
        elseif not open and id==0 then setBlock(x,y,z,10,v[3]) end
    end
end
while true do
    local x,y,z=getPlayerPos()
    x,y,z=x-X,y-Y,z-Z
    if (y==1 and z>=48 and z<=49 and math.abs(x-19)<=2) or
       (y==19 and x>=54 and x<=56 and math.abs(z)<=1) or
       (y==15 and x>=-76 and x<=-74 and math.abs(z)<=1) then
        setPos(X-9.5,Y-8,Z+116.5)
        camera(9,-4,90)
        landed=false
        tip("回到起点了。给下一位邮差设计一条新路吧！",4)
    elseif y < -38 then
        if landed then setPos(X-9.5,Y+20,Z+17.5)
        else setPos(X-9.5,Y-8,Z+116.5) end
        tip("云朵接住了你，再飞一次吧！",3)
    elseif math.abs(x+10)<=2 and z>=95 and z<=98 and y>=-11 and y<=-6 then
        glide()
    elseif not delivered and x>=12 and x<=22 and z>=7 and z<=16 and y>=1 and y<=5 then
        delivered=true
        tip("信送到了！穿过水幕，再从金环飞回来试试。",6)
        gate(true)
        opened=100
    end
    if y>=18 and x>=46 and x<=53 and math.abs(z)<=4 then
        stamp("head","晨光邮戳！去鲸尾看看？")
    elseif y>=14 and x>=-73 and x<=-69 and math.abs(z)<=3 then
        stamp("tail","长风邮戳！找找水幕外的金环。")
    elseif delivered and z==29 and x>=17 and x<=21 and y>=1 and y<=6 then
        stamp("water","水花邮戳！轮到你为邮局设计一条秘密通道了。")
    end
    local near=math.abs(x-19)<=3 and math.abs(z-ringZ)<=1 and y>=1 and y<=7
    if y==1 and math.abs(x-19)<=2 and z>=25 and z<=26 then
        if opened==0 then gate(true) end
        opened=100
    end
    if near and not inside then
        gate(true)
        opened=seconds*10
        tip("快！水幕打开了 "..seconds.." 秒。",2)
    end
    inside=near
    if opened>0 then
        if math.abs(z-29)<=1 and x>=17 and x<=21 then
            opened=seconds*10
        else
            opened=opened-1
            if opened==0 then gate(false) end
        end
    end
    wait(0.1)
end
