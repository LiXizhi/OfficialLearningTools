-- Cloud Mail. Local coordinates in blocks. Only install in a fresh superflat world.
local G=MyCompany.Aries.Game
local B,EM,C=G.BlockEngine,G.EntityManager,System.Core.Color
local player=EM.GetPlayer()
local X,Y,Z=19200,128,19200
if not player or not GameLogic.GetWorldDirectory():match("^/temp/WhaleMail%w+/$") or B:GetBlockId(X-10,Y-10,Z+116)~=0 then
    return {problem="Requires an empty temporary lesson world"}
end
local floor,abs,sqrt,cos,sin=math.floor,math.abs,math.sqrt,math.cos,math.sin
local function round(v) return floor(v+.5) end
local data={}
local function block(x,y,z,c)
    if not c then B:SetBlock(X+x,Y+y,Z+z,0,0,0);return end
    if not data[c] then data[c]=C.convert32_16(C.ToValue("#"..c)) end
    B:SetBlock(X+x,Y+y,Z+z,10,data[c],0)
end
local function box(x,y,z,w,h,d,c)
    for i=x,x+w-1 do for j=y,y+h-1 do for k=z,z+d-1 do block(i,j,k,c) end end end
end
local navy,blue,ice,snow="164979","318ECC","ABE4F2","FFF6DC"
local pine,leaf,lime="166C66","39A477","A2D959"
local gold,wood,dark,red,coral="FFBD31","CE834C","673E42","BA3541","FA6243"
local function dot(x,y,z) return (x*31+y*73+z*97+x*z*13)%23 end
local function lamp(x,y,z) B:SetBlock(X+x,Y+y,Z+z,87,0,0) end
-- Tapered shell. Horizontal slices overlap by a block even at the lip.
local function section(x)
    if x>=-36 then
        local t=(x-14)/60
        local f=sqrt(math.max(0,1-t*t))
        return 28*f,18*f,0
    end
    local t=(-36-x)/40
    return 15.48-12*t,10-7*t,13*t*t
end
local function skin(x,y,z,j,h)
    local n=dot(x,y,z)
    if j<-.29*h+sin(x*.15)*.8 then
        if x>5 and (z+x)%9==0 and j<-.6*h then return "8AC7E0" end
        return j<-.65*h and "E6F7F6" or ice
    end
    if j<-.20*h and x>26 then return navy end
    if j>h*.55 then return n<2 and "59B7DB" or blue end
    if n<3 and (x+z)%7<3 then return "80CDE6" end
    return j>0 and "227ABE" or "2368A4"
end
for x=-76,74 do
    local r,h,o=section(x)
    for z=-floor(r),floor(r) do
        local a=math.min(1,abs(z)/math.max(.01,r))
        local height=round(h*sqrt(1-a*a))
        for j=-height,height do
            local y=round(o)+j
            if abs(j)>=height-1 or abs(z)>=r*sqrt(math.max(0,1-(j/math.max(.01,h))^2))-1 or x>=72 or x==-76 then
                block(x,y,z,skin(x,y,z,j,h))
            end
        end
    end
end
for s=-1,1,2 do
    for t=0,27 do
        local cx=-73-round(t*.32)
        local w=round(10*(1-t/28)^.6)
        for i=-w,w do
            for j=0,1 do block(cx+i,12+round(t*t/95)+j,t*s,j==0 and ice or blue) end
        end
    end
    for t=0,27 do
        local w=round(9*(1-t/28)^.55)
        for i=-w,w do
            local y=-3-round(6*sin(t*.12))
            for j=-1,1 do block(15-t+i,y+j,(24+t)*s,j==-1 and snow or j==0 and ice or blue) end
        end
    end
    -- Eyes with stepped brows and highlights
    for x=42,50 do for y=-1,6 do
        local r,h=section(x)
        local z=round(r*sqrt(1-(y/h)^2))
        local q=(x-46)^2+(y-2)^2
        if q<=12 then
            block(x,y,z*s,"102343")
            block(x,y,(z+1)*s,(x==47 or x==48) and y>=3 and y<=4 and snow or y==0 and "155E85" or "102343")
        elseif y==6 and x>43 then block(x,y,z*s,ice) end
    end end
end
-- Meadows and the village promenade
for x=-27,54 do for z=-20,20 do
    if ((x-13)/41)^2+(z/20)^2<=1 then
        local r,h=section(x)
        local low=round(h*sqrt(math.max(0,1-(z/r)^2)))
        for y=low,18 do block(x,y,z,y==18 and (dot(x,y,z)<3 and "94CF55" or "79BE51") or y>=16 and pine or blue) end
    end
end end
local function tree(x,y,z,h)
    box(x,y,z,1,h,1,dark)
    for j=0,h do
        local r=math.min(3,floor((h-j)/2)+1,j+1)
        for i=-r,r do for k=-r,r do
            if abs(i)+abs(k)<=r+1 then block(x+i,y+h-2+j,z+k,j==h and lime or j%3==0 and pine or leaf) end
        end end
    end
end
local function house(x,y,z,w,h,roof)
    for i=-w,w do for k=-w,w do
        if abs(i)==w or abs(k)==w then
            for j=0,h-1 do
                local edge=abs(i)==w and abs(k)==w
                local a=abs(i)==w and k or i
                local c=(edge or j==h-1 or j==0) and dark or snow
                if abs(a)==w-2 and j>=1 and j<=2 then c=gold end
                if k==w and abs(i)<=1 and j<4 then c=nil end
                block(x+i,y+j,z+k,c)
            end
        end
    end end
    for i=-w-1,w+1 do
        local top=h+w-abs(i)
        box(x+i,y+top,z-w-1,1,2,2*w+3,abs(i)==w+1 and dark or roof)
        for s=-1,1,2 do
            box(x+i,y+h,z+w*s,1,top-h,1,snow)
            block(x+i,y+top,z+(w+1)*s,wood)
        end
    end
    box(x+w-2,y+h+2,z-1,2,5,2,dark)
    lamp(x,y+h-2,z)
end
box(-19,18,1,67,1,5,"F3CB88")
box(-12,18,3,5,1,15,"F3CB88")
for i,v in ipairs({{-17,-6},{-5,-8},{22,-8},{35,-6},{36,10},{-1,11}}) do
    house(v[1],19,v[2],4,5+i%2,i%2==0 and red or coral)
end
for _,v in ipairs({{-23,0},{-11,-10},{-14,8},{-16,7},{-1,-14},{15,-14},{27,-11},{44,0},{49,4},{42,9},{26,12},{10,15},{5,14}}) do
    tree(v[1],19,v[2],4+abs(v[1])%4)
end
-- Clock tower and descending stairwell
box(6,18,-6,11,1,11,wood)
for i=0,9,9 do for k=0,9,9 do box(6+i,19,-6+k,1,15,1,dark) end end
box(5,32,-7,12,1,12,wood)
box(6,33,-6,10,7,10,snow)
for i=0,6 do box(4+i,40+i,-8+i,14-2*i,1,14-2*i,i%2==0 and red or coral) end
box(10,46,-2,1,6,1,wood)
box(11,50,-2,5,2,1,coral)
for i=-3,3 do for j=-3,3 do
    if i*i+j*j<=10 then block(11+i,36+j,4,(i*i+j*j>6 or (i==0 and j>=0) or (j==0 and i>0)) and navy or gold) end
end end
local function face(yaw,angle)
    player:SetFacing(yaw)
    local cam=ParaCamera.GetAttributeObject()
    cam:SetField("CameraRotY",yaw)
    cam:SetField("CameraLiftupAngle",angle)
    cam:SetField("CameraObjectDistance",6)
end
-- Tower stair: enter from the promenade, turn on the blue landing.
box(6,18,3,11,1,4,wood)
box(8,1,-9,8,18,13,nil)
for i=0,8 do
    box(8,17-i,3-i,4,1,1,i%2==0 and wood or gold)
    box(12,8-i,-5+i,4,1,1,i%2==0 and wood or gold)
end
box(8,9,-9,8,1,4,blue)
for y=1,8 do
    box(8,y,-5,1,1,8,navy)
end
for _,z in ipairs({-8,-4,0,4}) do
    for _,x in ipairs({7,16}) do
        box(x,0,z,1,18,1,dark)
        for y=3,17,5 do lamp(x,y,z) end
    end
end
-- Post office. Copper ribs, hanging lanterns, shelves, fox postmaster.
box(3,0,-10,26,1,40,wood)
box(12,0,3,4,1,10,coral)
box(12,0,10,9,1,4,coral)
box(17,0,11,5,1,18,coral)
for _,x in ipairs({4,27}) do
    for z=4,18,5 do
        box(x,1,z,1,11,1,dark)
        for k=1,3 do
            local d=x==4 and k or -k
            box(x+d,11+k,z,1,1,1,wood)
        end
        box(x,3,z+1,1,1,3,ice)
        lamp(x,5,z)
    end
end
for _,x in ipairs({9,22}) do
    for z=6,16,5 do
        box(x,10,z,1,6,1,dark)
        lamp(x,9,z)
        block(x,8,z,gold)
    end
end
for y=1,6 do for z=5,17 do
    block(5,y,z,y%3==0 and dark or z%3==0 and gold or coral)
end end
box(22,1,8,4,2,8,dark)
box(22,3,8,4,1,8,gold)
box(24,4,10,1,4,5,coral)
box(23,4,10,1,2,5,coral)
box(23,4,11,1,1,3,snow)
block(22,5,12,navy)
for _,z in ipairs({10,14}) do
    block(24,8,z,dark)
    block(23,6,z,navy)
end
-- Exit corridor: keep the frame clear of the hull and the pectoral fin.
box(16,1,19,7,8,13,nil)
for z=19,29,5 do
    for _,x in ipairs({15,23}) do
        box(x,1,z,1,8,1,pine)
        lamp(x,4,z)
    end
    box(15,8,z,9,1,1,gold)
end
box(15,0,29,9,1,21,wood)
box(17,0,29,5,1,21,"F7D694")
for x=15,23 do
    for y=-34,18 do
        if y>=1 or y<0 then block(x,y,29,x%3==0 and ice or "42BFE7") end
    end
end
local function ring(x,y,z,r)
    for i=-r,r do for j=-r,r do
        local d=i*i+j*j
        if d<=(r+.5)^2 and d>=(r-.5)^2 then
            block(x+i,y+j,z,(i+j)%3==0 and "FFF2A0" or gold)
        end
    end end
    for _,s in ipairs({-1,1}) do lamp(x+s*r,y,z) end
end
ring(19,4,45,4)
box(17,0,45,5,1,1,gold)
-- Weather, distant islands and cloud banks
local function cloud(x,y,z,r)
    for i=-r,r do for j=-floor(r/2),floor(r/2) do
        local t=1-(i/r)^2-(2*j/r)^2
        if t>=0 then
            local top=round(t*r*.25)
            block(x+i,y,z+j,"B6DBEF")
            box(x+i,y+1,z+j,1,top+1,1,"F8FEFF")
        end
    end end
end
for i=1,19 do
    local x,z=round(109*cos(i*2.4)),round(92*sin(i*2.4))
    local y=-38-i%5*4
    cloud(x,y,z,12+i%6)
    cloud(x+9,y+3,z,8)
end
for _,p in ipairs({{-49,26,48},{58,29,36},{-75,-7,54},{71,-19,61},{-33,-23,79},{36,-16,68},{-61,30,-35},{90,12,-35}}) do
    local x,y,z=p[1],p[2],p[3]
    for j=0,9 do
        local r=round(6-j*.6)
        for i=-r,r do for k=-r,r do
            if i*i+k*k<=r*r then block(x+i,y-j,z+k,j==0 and lime or j<3 and pine or navy) end
        end end
    end
    tree(x,y+1,z,6)
    tree(x+3,y+1,z+2,4)
    box(x-3,y-18,z+4,2,19,1,"5DCFF5")
end
-- Starting island. Flags frame the long view instead of obscuring the whale.
box(-26,-12,119,33,3,19,pine)
box(-26,-10,119,33,1,19,leaf)
house(-20,-9,127,4,5,red)
tree(1,-9,125,6)
tree(-2,-9,134,5)
for z=97,132 do
    for x=-12,-8 do block(x,-10,z,z%3==0 and "DB985A" or "F0B977") end
    if z<122 then
        for _,x in ipairs({-13,-7}) do
            box(x,-10,z,1,1,1,dark)
            if z%6==0 then
                box(x,-12,z,1,3,1,wood)
                block(x,-9,z,gold)
            end
        end
    end
end
for x=-23,3 do for z=119,123 do
    if abs(x+10)>3 and dot(x,1,z)<6 then
        block(x,-9,z,dot(x,1,z)%2==0 and gold or snow)
    end
end end
box(-12,-10,97,5,1,2,gold)
ring(-10,5,78,5)
ring(-10,18,46,4)
box(-14,18,12,9,1,10,wood)
box(-12,18,12,5,1,10,"F3CB88")
for _,x in ipairs({-14,-6}) do
    box(x,19,21,1,3,1,red)
    lamp(x,22,21)
end
-- Beacon markings: the brass stripe leads from the quay to the stair.
box(-10,18,4,1,1,17,gold)
box(-10,18,4,20,1,1,gold)
for i=0,8 do
    block(9,17-i,3-i,gold)
    block(13,8-i,-5+i,gold)
end
box(9,9,-6,5,1,1,gold)
box(13,0,4,1,1,8,gold)
box(14,0,11,6,1,1,gold)
box(17,0,25,5,1,2,gold)
for _,x in ipairs({11,20,25}) do
    for _,z in ipairs({6,10,14,18}) do lamp(x,0,z) end
end
for _,z in ipairs({8,16}) do
    box(21,1,z,1,3,1,dark)
    lamp(21,4,z)
end
-- Wooden frames, midnight walls and portholes.
for z=4,18 do
    box(28,1,z,1,10,1,navy)
end
for _,x in ipairs({4,10,16,22,27}) do
    if x<15 or x>23 then
        box(x,1,19,1,10,1,dark)
        lamp(x,6,19)
    end
end
for _,x in ipairs({-23,3}) do
    box(x,-9,119,1,7,1,dark)
    box(x,-3,119,1,1,5,red)
end
for _,p in ipairs({{-72,-14,33},{-66,-15,32},{71,-18,28},{60,-18,41},{-64,13,-11},{-4,-22,70},{36,-24,58},{-44,-19,64}}) do
    cloud(p[1],p[2],p[3],9)
    cloud(p[1]+6,p[2]+1,p[3],6)
end
-- Homeward pads on the tail, observatory and outer deck.
-- A path down the narrowing spine leads to the tail.
for x=-71,-27 do
    local r,h,o=section(x)
    local top=round(h)+round(o)
    if x>=-35 then top=math.max(top,18-math.abs(x+27)) end
    box(x,top,-1,1,1,3,wood)
    if x%6==0 then block(x,top,0,gold) end
end
box(-78,14,-3,10,1,7,wood)
box(-76,14,-1,3,1,3,gold)
box(46,18,-4,12,1,9,wood)
box(54,18,-1,3,1,3,coral)
box(17,0,48,5,1,2,coral)
local o=GameLogic.options
o:SetMaxViewDist(192)
o:SetRenderDist(192)
o:SetFogEnd(190)
o:SetFogStart(140)
player:SetBlockPos(X-10,Y-9,Z+116)
face(math.pi/2,-.065)
ParaCamera.GetAttributeObject():SetField("CameraObjectDistance",9)
cmd("/time 0.12")
cmd("/sethome 19190 119 19316")
return {built=true}
