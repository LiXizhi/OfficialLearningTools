local G=MyCompany.Aries.Game
local B=G.BlockEngine
local x,y,z=19216,129,19215
local names=G.block_types.names
if B:GetBlockId(x,y,z)~=0 then return {problem="occupied"} end
B:SetBlock(x,y,z,names.CodeBlock,0,3)
local e=G.EntityManager.GetBlockEntity(x,y,z)
e:SetDisplayName("WhaleMail")
e:SetNPLCode([==[
-- FLIGHT
]==])
B:SetBlock(x-1,y,z,names.PowerBlock,0,3)
e:SetPowered(true)
return {power=B:GetBlockData(x,y,z),size=#e:GetCommand()}
