-- All props face local +Z, with the origin on their supporting plane.
-- A closed Lid's pivot is the rear hinge. Local -X rotation opens it.
local P = {}
local CF, V = CFrame.new, Vector3.new
local function rot(x,y,z)
	return CFrame.Angles(math.rad(x),math.rad(y),math.rad(z))
end
local function col(hex) return Color3.fromHex(hex) end
local gold, honey, light, ink = col("FFBB29"),col("BD6216"),col("FFF1BD"),col("2C1725")
local oak, leather, dark, ivory = col("924527"),col("723520"),col("45232A"),col("FFF5DA")
local wood, fabric, glow = Enum.Material.Wood,Enum.Material.Fabric,Enum.Material.Neon
local function model(name, pivot, parent)
	local m = Instance.new("Model")
	m.Name = name
	m.WorldPivot = pivot or CFrame.identity
	m.Parent = parent
	return m
end
local function part(m, typ, c, at, w,h,d, mat)
	local p = Instance.new("Part")
	p.Shape = typ
	p.Anchored, p.CanCollide, p.CanTouch, p.CanQuery = true,false,false,true
	p.Material = mat or Enum.Material.SmoothPlastic
	p.Color, p.Size, p.CFrame = c,V(w,h,d),at
	p.TopSurface,p.BottomSurface = Enum.SurfaceType.Smooth,Enum.SurfaceType.Smooth
	p.Parent = m
	return p
end
local function box(m,c,at,w,h,d,mat)
	return part(m,Enum.PartType.Block,c,at,w,h,d,mat)
end
local function ball(m,c,at,w,h,d,mat)
	local p=part(m,Enum.PartType.Block,c,at,w,h,d,mat)
 local mesh=Instance.new("SpecialMesh") mesh.MeshType=Enum.MeshType.Sphere mesh.Parent=p
 return p
end
local function cyl(m,c,at,length,diam,mat)
	return part(m,Enum.PartType.Cylinder,c,at,length,diam,diam,mat)
end
local function disc(m,c,at,diam,depth,mat)
	return cyl(m,c,at*rot(0,90,0),depth,diam,mat)
end
local function ring(m,c,at,diam,height,mat)
	return cyl(m,c,at*rot(0,0,90),height,diam,mat)
end
local function gem(m,c,at,size)
	box(m,gold,at*rot(0,0,45),size,size,size*.29)
	box(m,c,at*CF(0,0,size*.18)*rot(0,0,45),size*.69,size*.69,size*.18)
	ball(m,light,at*CF(-size*.13,size*.09,size*.28),size*.15,size*.16,.04)
end

function P.sack()
	local m = model("Sack")
	local cloth, cord = col("ECB16E"),col("FFBA59")
	ball(m,cloth,CF(0,.84,0),2.52,1.66,2.1,fabric)
	ball(m,cloth,CF(0,1.32,0),2.05,1.3,1.78,fabric)
	ring(m,cloth,CF(0,.12,0),1.69,.24,fabric)
	for i=0,9 do
		local a = rot(0,36*i,0)
		ball(m,cloth,a*CF(0,1.49,.47)*rot(-28,0,0),.55,1.26,.48,fabric)
		local lip = a*CF(0,2.48,.46)*rot(31,0,0)
		box(m,cloth,lip,.44,.74,.24,fabric)
		box(m,light,lip*CF(0,.36,0),.45,.055,.25)
	end
	ring(m,leather,CF(0,2.22,0),.81,.16)
	ring(m,cord,CF(0,2.055,0),1.25,.18)
	for i=0,23 do
		ball(m,cord,rot(0,15*i,0)*CF(0,2.055,.565)*rot(0,0,-28),.19,.235,.19)
	end
	ball(m,cord,CF(0,2.05,.68),.38,.32,.28)
	for _,s in ipairs({-1,1}) do
		local a = CF(0,2.06,.69)*rot(-21,0,20*s)
		ring(m,cord,a*CF(0,-.48,0),.117,1.02)
		if s<0 then
			ring(m,gold,a*CF(0,-.98,0),.2,.15)
			box(m,cord,a*CF(0,-1.15,0),.22,.25,.19)
		end
	end
	local seal = CF(.27,1.21,1.065)*rot(-13,10,0)
	disc(m,honey,seal,.87,.17)
	disc(m,gold,seal*CF(0,0,.09),.82,.12)
	disc(m,honey,seal*CF(0,0,.16),.65,.04)
	disc(m,gold,seal*CF(0,0,.19),.58,.04)
	for _,r in ipairs({0,90}) do
		ball(m,light,seal*CF(0,0,.22)*rot(0,0,r),.13,.53,.065,glow)
	end
	return m
end

function P.chest(index,color)
	local m = model("Chest"..index)
	box(m,dark,CF(0,.14,0),2.52,.245,1.82,wood)
	for _,s in ipairs({-1,1}) do
		box(m,oak,CF(s*1.17,.57,0),.14,1.06,1.75,wood)
		box(m,dark,CF(0,.58,s*.81),2.4,1,.095,wood)
		for j=0,2 do
			box(m,j==2 and color or (j==1 and oak or leather),CF(0,.24+j*.34,.881*s),2.46,.325,.125,wood)
		end
		box(m,gold,CF(0,1.094,s*.87),2.57,.108,.16)
		box(m,gold,CF(s*1.21,1.094,0),.135,.108,1.75)
		for _,t in ipairs({-1,1}) do
			box(m,gold,CF(s*1.125,.61,t*.86),.25,1.08,.22)
			box(m,gold,CF(s*1.125,.16,t*.85),.37,.32,.28)
			box(m,gold,CF(s*1.125,1.035,t*.85),.365,.3,.28)
			ball(m,light,CF(s*1.125,1.035,t*.998),.113,.113,.07)
		end
	end
	local lid = model("Lid",CF(0,1.16,-.94),m)
	-- Seven barrel-vault slats, with continuous brass straps.
	for j=-3,3 do
		local a = math.rad(j*24)
		local y,z = .59*math.cos(a),.842*math.sin(a)
		local t = math.atan2(.59*math.sin(a),.842*math.cos(a))
		local frame = CF(0,1.16+y,z)*CFrame.Angles(t,0,0)
		local arc = .425*math.sqrt((.59*math.sin(a))^2+(.842*math.cos(a))^2)
		box(lid,color,frame,2.45,.18,arc+.028)
		for _,s in ipairs({-1,1}) do
			box(lid,gold,frame*CF(s*1.125,.037,0),.306,.19,arc+.072)
			box(lid,oak,CF(s*1.196,1.16+y*.5,z),.094,y+.03,.29)
		end
	end
	box(lid,honey,CF(0,1.01,.977),.59,.589,.12)
	box(lid,gold,CF(0,1.03,1.044),.554,.524,.105)
	disc(lid,ink,CF(0,1.093,1.109),.192,.04)
	box(lid,ink,CF(0,.973,1.108),.104,.173,.042)
	return m
end

function P.parcel()
	local m = model("Parcel")
	local kraft = col("E8A15C")
	local ribbon = col("D93743")
	box(m,leather,CF(0,.082,0),3.12,.16,2.12)
	for _,s in ipairs({-1,1}) do
		box(m,kraft,CF(0,.62,1*s),3.12,1.18,.134)
		box(m,kraft,CF(s*1.49,.62,0),.136,1.18,1.91)
		box(m,ribbon,CF(0,.62,1.07*s),.27,1.18,.05)
		box(m,ribbon,CF(s*1.56,.62,0),.05,1.18,.27)
		box(m,honey,CF(0,.105,s*1.057),3.13,.175,.064)
	end
	local lid = model("Lid",CF(0,1.21,-1.077),m)
	box(lid,col("FFD18C"),CF(0,1.3,0),3.2,.19,2.2)
	box(lid,ribbon,CF(0,1.31,0),.28,.21,2.224)
	box(lid,ribbon,CF(0,1.325,0),3.22,.21,.28)
	ring(lid,gold,CF(0,1.47,0),.54,.114)
	ring(lid,honey,CF(0,1.533,0),.395,.031)
	box(lid,light,CF(0,1.56,0)*rot(0,45,0),.207,.035,.207)
	local note = CF(.76,1.414,-.51)*rot(0,-12,0)
	box(lid,ivory,note,.85,.035,.51)
	for i=1,3 do box(lid,oak,note*CF(-.062,.025,(i-2)*.1),.497,.025,.04) end
	return m
end

-- Slightly inclined presentation plane so each silhouette reads from above.
local function eyes(m,a,x)
	for _,s in ipairs({-1,1}) do
		ball(m,ink,a*CF(s*x,0,0),x*.63,x*1.12,.13)
		ball(m,ivory,a*CF(s*x-x*.068,x*.19,.07),x*.14,x*.17,.026)
	end
end

function P.item(id)
	local m = model("Item"..id)
	local a = CF(0,.63,0)*rot(-39,0,-12)
	if id==1 then -- Fang
		local t = a*rot(0,0,26)
		ring(m,honey,t*CF(0,.455,0),.7,.32)
		ring(m,gold,t*CF(0,.31,0),.74,.16)
		ring(m,ivory,t*CF(0,.049,0),.625,.4)
		ring(m,ivory,t*CF(-.062,-.25,0)*rot(0,0,-22),.455,.46)
		ring(m,light,t*CF(-.267,-.49,0)*rot(0,0,-53),.245,.36)
		ring(m,ivory,t*CF(-.47,-.6,0)*rot(0,0,-65),.13,.21)
		gem(m,col("FA2942"),t*CF(0,.36,.33),.23)
	elseif id==2 then -- Ruby heart
		box(m,col("DC1046"),a*rot(0,0,45),.91,.91,.52)
		for _,s in ipairs({-1,1}) do
			ball(m,col("FB164A"),a*CF(.306*s,.314,0),.767,.765,.626)
		end
		box(m,col("FF3255"),a*CF(0,.108,.26)*rot(0,0,45),.656,.656,.145)
		ball(m,light,a*CF(-.39,.476,.289)*rot(0,0,-39),.104,.219,.075)
	elseif id==3 then -- Toadstool
		local stem = CF(0,.38,.115)*rot(-14,0,-9)
		ring(m,light,stem,.519,.65)
		ball(m,ivory,stem*CF(0,-.159,0),.605,.403,.608)
		local cap = stem*CF(0,.491,0)
		ball(m,col("E21035"),cap,1.43,.898,1.31)
		ball(m,col("FF4746"),cap*CF(0,.112,0),1.324,.79,1.244)
		for j=0,5 do
			ball(m,ivory,cap*rot(0,j*60,0)*CF(0,.311,.521)*rot(-28,0,0),.247,.228,.11)
		end
		ball(m,ivory,cap*CF(0,.499,0),.37,.109,.358)
	elseif id==4 then -- Herb sprig
		local t = a*rot(0,0,-13)
		box(m,col("5FA82E"),t,.12,1.47,.125)
		for j=0,1 do
			for _,s in ipairs({-1,1}) do
				local l=t*CF(s*.264,j*.425-.268,0)*rot(0,0,-64*s)
				ball(m,j==1 and col("8EDD26") or col("48AD34"),l,.394,.722,.282)
				box(m,col("CDED3D"),l*CF(0,-.064,.14),.054,.369,.036)
			end
		end
		ball(m,col("BBF036"),t*CF(0,.524,0),.41,.59,.22)
	elseif id==5 then -- Crystal cluster
		for i=-1,1 do
			local size=i==0 and 1 or .69
			local t=CF(i*.339,.12,math.abs(i)*.143)*rot(-8,40,-i*29)
			box(m,col("00D4EF"),t*CF(0,.467*size,0),.493*size,.956*size,.493*size)
			box(m,col("59FCFF"),t*CF(0,.952*size,0)*rot(0,0,45),.36*size,.36*size,.453*size)
			box(m,col("B2FFFF"),t*CF(0,.557*size,.251*size),.075,.729*size,.035,glow)
		end
	elseif id==6 then -- Gold nugget
		box(m,honey,CF(0,.29,0)*rot(0,22,0),1.23,.56,.81)
		box(m,gold,CF(-.195,.584,0)*rot(-8,18,33),.755,.792,.932)
		box(m,col("FFDE34"),CF(.314,.535,0)*rot(28,-18,-17),.704,.661,.739)
		box(m,gold,CF(0,.59,.37)*rot(-25,0,21),.754,.474,.38)
		gem(m,light,CF(-.165,.78,.448)*rot(-30,0,0),.202)
	elseif id==7 then -- Sword
		local t = a*rot(0,0,-31)
		ring(m,leather,t*CF(0,-.59,0),.178,.55)
		ball(m,gold,t*CF(0,-.866,0),.3,.28,.284)
		box(m,gold,t*CF(0,.132,0),.41,1.033,.206)
		box(m,gold,t*CF(0,.644,0)*rot(0,0,45),.29,.29,.2)
		box(m,ivory,t*CF(0,.171,.108),.255,.92,.07)
		box(m,ivory,t*CF(0,.627,.108)*rot(0,0,45),.18,.18,.07)
		box(m,gold,t*CF(0,-.355,0),.896,.168,.267)
		gem(m,col("16D9EB"),t*CF(0,-.335,.175),.292)
	elseif id==8 then -- Shield
		disc(m,gold,a,1.46,.372)
		disc(m,col("5C31B1"),a*CF(0,0,.203),1.236,.134)
		gem(m,col("C563FE"),a*CF(0,0,.326),.64)
		for i=0,7 do
			ball(m,light,a*rot(0,0,i*45)*CF(0,.666,.186),.097,.097,.083)
		end
	elseif id==9 then -- Carrot
		local t = a*rot(0,0,-27)
		for i=0,4 do
			local p=t*CF(0,.21-i*.212,0)
			ring(m,col("FF8221"),p,.728-i*.127,.229)
			ring(m,col("F2660D"),p*CF(0,.096,0),.729-i*.127,.044)
		end
		for i=-1,1 do
			box(m,i==0 and col("BCF428") or col("6BD825"),t*CF(.16*i,.539,0)*rot(0,0,-i*34),.211,.522,.222)
		end
	elseif id==10 then -- Roast
		local t = a*rot(0,0,-64)
		ring(m,ivory,t*CF(0,-.386,0),.213,.732)
		for _,s in ipairs({-1,1}) do
			ball(m,ivory,t*CF(.118*s,-.732,0),.294,.282,.294)
		end
		ball(m,col("AE3921"),t*CF(0,.252,0),1.033,1.093,1.012)
		local cut=t*CF(0,.57,.083)*rot(32,0,0)
		ring(m,col("FEAF85"),cut,.956,.163)
		ring(m,col("FF5C60"),cut*CF(0,.081,0),.784,.08)
		ring(m,ivory,cut*CF(0,.134,0),.225,.056)
	elseif id==11 then -- Slime
		local lime=col("65F22A")
		ball(m,col("25C562"),CF(0,.359,0),1.448,.716,1.325)
		ball(m,lime,CF(0,.617,0),1.241,1.087,1.104)
		ball(m,lime,CF(.129,1.04,-.034),.515,.516,.484)
		local face=CF(0,.661,0)*rot(-28,0,0)
		eyes(m,face*CF(0,0,.504),.212)
		ball(m,ink,face*CF(0,-.104,.55),.14,.085,.044)
		ball(m,ivory,face*CF(-.248,.233,.434),.204,.131,.078)
	else -- Paw
		local fur=col("B45C35")
		ball(m,fur,a*CF(0,-.201,0),1.232,.936,.689)
		ball(m,col("FFB18A"),a*CF(0,-.191,.299),.828,.543,.202)
		for i=-1,1 do
			local t=a*CF(i*.49,.511-math.abs(i)*.124,0)
			ball(m,fur,t,.489,.591,.469)
			ball(m,col("FFB18A"),t*CF(0,0,.204),.321,.369,.127)
		end
	end
	return m
end

local outfits = {"138681","FFF2DA","7340C4","6084A9","246298","A4432C"}
local hairColors = {"532720","923F21","E1B7FF","38223A","D55319","244922"}
function P.person(index)
	local i = index or 1
	local m = model("Visitor"..i)
	local suit = col(outfits[i])
	local shade = suit:Lerp(ink,.3)
	local hair = col(hairColors[i])
	local skin = i==6 and col("8CDC58") or (i==3 and col("CC8058") or col("FFBE84"))
	local trim = (i==2 or i==4) and col("CE283A") or suit
	local jewel = (i==1 or i==3) and col("36EBCE") or col("FF364B")

	-- Boots, tunic and travel pack.
	box(m,leather,CF(0,3.32,-.86),2.72,2.52,1.083)
	box(m,oak,CF(0,4.24,-.871),2.88,.665,1.195)
	cyl(m,col("D29957"),CF(0,4.66,-1.05),3.493,.827)
	for _,s in ipairs({-1,1}) do
		cyl(m,leather,CF(s*1.225,4.66,-1.05),.179,.879)
		cyl(m,light,CF(s*1.75,4.66,-1.05),.085,.652)
		cyl(m,honey,CF(s*1.795,4.66,-1.05),.054,.322)
		box(m,dark,CF(s*.58,1.51,0),1.072,1.913,1.083)
		box(m,leather,CF(s*.58,.741,.084),1.153,1.333,1.404)
		box(m,oak,CF(s*.58,1.314,.084),1.214,.325,1.487)
		box(m,dark,CF(s*.58,.136,.117),1.219,.272,1.522)
	end
	box(m,shade,CF(0,3.076,0),2.442,2.331,1.423)
	box(m,i==2 and ivory or leather,CF(0,3.306,.683),1.648,1.847,.17)
	box(m,trim,CF(0,3.193,.763),1.056,1.494,.09)
	box(m,oak,CF(0,3.355,.884)*rot(0,0,-34),.348,2.154,.128)
	box(m,dark,CF(0,2.489,0),2.636,.474,1.684)
	box(m,gold,CF(0,2.489,.898),.795,.637,.186)
	box(m,leather,CF(0,2.489,1.004),.519,.352,.093)
	for _,s in ipairs({-1,1}) do
		local arm = CF(1.362*s,3.986,0)*rot(-23,0,14*s)
		box(m,i==4 and shade or skin,arm*CF(0,-1.228,0),.957,2.04,1.118)
		box(m,trim,arm*CF(0,-.335,0),1.122,1.035,1.44)
		box(m,gold,arm*CF(0,-.815,0),1.152,.129,1.461)
		box(m,i==2 and trim or leather,arm*CF(0,-1.711,0),.994,.351,1.165)
		box(m,gold,arm*CF(0,-1.569,0),1.029,.11,1.187)
		box(m,skin,arm*CF(0,-2.085,0),.953,.609,1.091)
		local fold=CF(s*.672,4.093,.575)*rot(0,s*9,s*13)
		box(m,gold,fold*CF(0,-.24,0),1.66,.135,1.01)
		box(m,trim,fold,1.67,.483,1.027)
	end
	gem(m,jewel,CF(0,3.976,1.117),.573)
	-- Large friendly face, cheeks, glossy eyes and fringe.
	ring(m,skin,CF(0,5.095,0),2.17,1.701)
	ball(m,skin,CF(0,4.359,0),2.158,.521,2.158)
	ring(m,hair,CF(0,5.827,0),2.324,.586)
	eyes(m,CF(0,5.055,1.05),.353)
	for _,s in ipairs({-1,1}) do
		local ear=CF(s*1.056,4.99,0)
		ball(m,skin,ear,.411,.527,.372)
		if i==6 then
			ball(m,skin,ear*CF(s*.293,.105,0)*rot(0,0,s*24),1.238,.421,.372)
			ball(m,col("F4A571"),ear*CF(s*.317,.11,.081)*rot(0,0,s*24),.847,.268,.258)
		end
		ball(m,i==6 and col("96B843") or col("EF8968"),CF(s*.65,4.818,.867),.305,.164,.104)
		box(m,hair,CF(s*.94,5.53,.473)*rot(0,0,s*17),.387,.781,.628)
		box(m,hair,CF(s*.578,5.614,.896)*rot(0,0,-s*28),.688,.337,.483)
	end
	box(m,hair,CF(-.156,5.634,1.035)*rot(0,0,32),.817,.355,.409)
	ball(m,ink,CF(0,4.644,1.071),.589,.332,.173)
	ball(m,col("F66A7D"),CF(0,4.577,1.142),.371,.136,.056)
	box(m,ivory,CF(0,4.751,1.14),.429,.064,.043)
	if i==2 then
		ring(m,ivory,CF(0,6.037,0),2.397,.527)
		for j=0,5 do
			ball(m,ivory,rot(0,j*60,0)*CF(0,6.539,.82),1.283,1.279,1.248)
		end
		ball(m,ivory,CF(0,6.713,0),1.97,1.177,1.95)
		for _,s in ipairs({-1,1}) do
			ball(m,hair,CF(.233*s,4.829,1.115)*rot(0,0,-13*s),.525,.148,.176)
		end
	elseif i==4 then
		ball(m,suit,CF(0,5.882,0),2.533,1.695,2.357)
		ring(m,shade,CF(0,5.846,0),2.558,.375)
		ring(m,gold,CF(0,5.681,0),2.609,.094)
		for _,s in ipairs({-1,1}) do
			box(m,suit,CF(s*1.097,5.221,.218),.29,1.137,1.476)
			disc(m,gold,CF(s*1.097,5.35,.956),.196,.09)
		end
		box(m,gold,CF(0,6.204,.154),.191,.96,2.06)
		for j=0,5 do
			local crest=CF(0,6.356,-.347)*rot(j*21-54,0,0)
			box(m,trim,crest*CF(0,.554,0),.302,.856,.355)
		end
		gem(m,jewel,CF(0,5.888,1.296),.422)
	else
		if i==3 then
			for _,s in ipairs({-1,1}) do
				disc(m,gold,CF(.387*s,5.065,1.109),.679,.081)
				disc(m,col("472958"),CF(.387*s,5.065,1.153),.546,.074)
				ball(m,col("95F6FF"),CF(.387*s-.08,5.13,1.194)*rot(0,0,-32),.105,.277,.057)
			end
			box(m,gold,CF(0,5.048,1.111),.186,.064,.06)
		elseif i==5 then
			ball(m,hair,CF(0,4.324,.786),1.815,1.167,.649)
			for j=-2,2 do
				ball(m,hair,CF(j*.295,4.061+math.abs(j)*.164,1.004),.414,1.11,.304)
			end
			for _,s in ipairs({-1,1}) do
				ball(m,col("FA7E31"),CF(.326*s,4.744,1.108)*rot(0,0,-19*s),.855,.311,.278)
			end
			ball(m,skin,CF(0,4.915,1.166),.538,.423,.542)
		end
		local hat=CF(0,5.917,0)*rot(-4,0,i==1 and 9 or -5)
		local felt = i==5 and col("EC3927") or suit
		local wide=i==1 or i==3
		ring(m,felt,hat,wide and 4.12 or 2.657,.197)
		ring(m,felt,hat*CF(0,.269,0),2.316,.526)
		ring(m,gold,hat*CF(0,.262,0),2.365,.179)
		gem(m,jewel,hat*CF(0,.343,1.182),.522)
		for j=1,5 do
			local cap=hat*CF(-.035*j*j,.353+j*.144,0)*rot(0,0,7*j)
			ring(m,felt,cap,2.227-j*.308,.336)
		end
		ball(m,felt,hat*CF(-1.111,.996,0),.728,.64,.706)
		ball(m,gold,hat*CF(-1.346,.72,0),.271,.279,.271)
	end
	return m
end

return P
