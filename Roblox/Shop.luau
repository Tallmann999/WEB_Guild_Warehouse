-- Static set for the three seated cameras. All measurements in studs.
return function(parent)
	local V, T, R = Vector3.new, CFrame.new, CFrame.Angles
	local pi, sin, cos = math.pi, math.sin, math.cos
	local wood, cloth = Enum.Material.Wood, Enum.Material.Fabric
	local glow, smooth = Enum.Material.Neon, Enum.Material.SmoothPlastic
	local dark, beam, oak, honey = "482738", "733931", "A85A38", "D88A4D"
	local brass, edge, cream, teal = "EEA438", "FFDA70", "FFE2AF", "107677"
	local colors = {}
	local section, base
	local function group(name, placement)
		section = Instance.new("Model")
		section.Name = name
		section.Parent = parent
		base = placement
	end
	local function block(name, x,y,z, w,h,d, color, mat, rot, shape)
		local part = Instance.new("Part")
		part.Name = name
		part.Size = V(w,h,d)
		part.CFrame = base*T(x,y,z)*(rot or CFrame.identity)
		colors[color] = colors[color] or Color3.fromHex(color)
		part.Color = colors[color]
		part.Material = mat or smooth
		if shape then part.Shape = shape end
		part.Anchored = true
		part.CanCollide = false
		part.CanTouch = false
		part.CanQuery = false
		part.CastShadow = mat ~= glow and w*h*d > 0.17
		part.Parent = section
		return part
	end
	local function ball(name,x,y,z,w,h,d,c,rot)
		return block(name,x,y,z,w,h,d,c,smooth,rot,Enum.PartType.Ball)
	end
	local function drum(name,x,y,z,h,r,c,mat,rot)
		return block(name,x,y,z,h,r*2,r*2,c,mat,rot or R(0,0,pi/2),Enum.PartType.Cylinder)
	end
	local function light(p,c,range,power)
		local l = Instance.new("PointLight")
		l.Color = Color3.fromHex(c)
		l.Range, l.Brightness = range, power
		l.Parent = p
	end
	local function lamp(x,y,z,s)
		local function cube(xx,yy,zz,w,h,c,m)
			return block("Lantern",x+xx*s,y+yy*s,z+zz*s,w*s,h*s,w*s,c,m)
		end
		light(cube(0,.94,0,.91,1.14,"FFDD78",glow),"FFBC64",7*s,1.2)
		for _,i in {-1,1} do
			for _,j in {-1,1} do
				cube(.48*i,.94,.48*j,.105,1.2,"5C3231")
			end
		end
		for _,iy in {.22,1.66} do
			cube(0,iy,0,1.27,.26,dark)
			cube(0,iy+.13,0,1.19,.06,brass)
		end
		cube(0,.065,0,1.08,.13,beam)
		cube(0,1.87,0,.9,.18,beam)
		cube(0,2.01,0,.54,.11,dark)
		for i=0,6 do
			local a = pi*i/6
			block("Handle",x+cos(a)*s*.26,y+(2.08+sin(a)*.26)*s,z,.11*s,.18*s,.11*s,brass,smooth,R(0,0,a))
		end
	end
	local covers = {"913049","127F79","504083","A53A4C","294A6B","D17B3A","317375"}
	local function library(x,y,z,rows)
		local h = 2.45*rows
		block("Back",x,y+h/2,z,5.86,h,.25,"51292B",wood)
		for _,s in {-1,1} do
			block("Upright",x+2.92*s,y+h/2,z+.57,.35,h,1.6,beam,wood)
			block("Edge",x+2.92*s,y+h/2,z+1.4,.15,h,.09,oak,wood)
		end
		for row=0,rows do
			local bottom=y+2.45*row
			block("Shelf",x,bottom,z+.72,6.33,.29,1.9,oak,wood)
			block("Lip",x,bottom+.1,z+1.68,6.35,.055,.05,honey)
			if row == rows then break end
			local gap = row%2==0 and 1 or 5
			for i=1,7 do
				if i>=gap and i<=gap+1 then continue end
				local bx, bh = x+(i-4)*.69,1.34+.16*((i*3+row)%5)
				local c = covers[(i+row*3)%#covers+1]
				block("Tome",bx,bottom+.16+bh/2,z+.87,.65,bh,1.14,c,cloth)
				for _,by in {.41,bh-.1} do
					block("Foil",bx,bottom+by,z+1.45,.64,.115,.04,brass)
				end
			end
			local px=x+(gap-3.5)*.69
			if row%2==0 then
				for i=1,3 do
					local sx, sy = px+(i==3 and 0 or i-.15-1.37)*.58,bottom+(i==3 and .91 or .42)
					drum("Paper",sx,sy,z+.85,1.5,.25,cream,wood,R(0,pi/2,0))
					drum("ScrollSeal",sx,sy,z+.85,.29,.27,teal,smooth,R(0,pi/2,0))
				end
			else
				drum("Stand",px,bottom+.26,z+.93,.2,.53,brass)
				ball("Flask",px,bottom+.83,z+.93,1.1,1.14,1.1,"219CBA")
				drum("Cork",px,bottom+1.48,z+.93,.33,.31,brass)
			end
		end
	end
	local function ivy(x,y,z,n)
		for strand=-1,1 do
			local xx = x+strand*.65
			local len = n-(strand==1 and 2 or strand==-1 and 3 or 0)
			block("Ivy",xx,y-len*.21,z,.065,len*.42,.065,"568320")
			for i=1,len do
				local side = (i%2)*2-1
				local size = 1-i*.055
				local col = ({"86B52E","54892E","AECE39","6A9E1F"})[(strand+i)%4+1]
				block("Leaf",xx+side*.25*size,y-i*.42,z+.09+strand*.11,
					.87*size,.84*size,.2,col,smooth,R(.18,side*.3,pi/4+side*.08))
			end
		end
	end
	local function glass(x,y,z)
		block("LeadedFrame",x,y,z,4.84,6.1,.38,dark,wood)
		local panes = {"41CBE8","9268F0","4BCACD","78DCEF","EC91DE"}
		for i=-1,1 do
			for j=-1,2 do
				local p = block("Glass",x+i*1.41,y+(j-.5)*1.33,z+.205,1.31,1.23,.1,panes[(i+j*2)%5+1],glow)
				p.Transparency=.17
			end
		end
		for i,c in {dark,brass,"FFDF71"} do
			local size = 2.05-(i-1)*.34
			block("Sun",x,y,z+.23+.07*i,size,size,.11,c,i==3 and glow or smooth,R(0,0,pi/4))
		end
		for _,s in {-1,1} do
			block("Trim",x+s*2.35,y,z+.1,.33,6.05,.64,beam,wood)
			block("Sill",x,y+s*3,z+.24,5.41,.4,.92,oak,wood)
			block("Gable",x+s*1.18,y+3.69,z,.38,2.98,.49,beam,wood,R(0,0,s*1.02))
		end
	end

	-- Front elevation. The arch is offset to leave room for the guest on the left.
	group("Oak_Gateway",T(1.6,0,-19))
	for _,s in {-1,1} do
		block("Plaster",s*12.61,8,0,14.32,16,.68,cream)
		for _,xx in {5.76,8.48,15.37} do
			block("Post",s*xx,8,.35,.85,16,.9,beam,wood)
			block("Highlight",s*(xx-.35),8,.83,.09,16,.1,oak,wood)
		end
		for _,h in {1,3.55,9.42,14.7} do
			block("Beam",s*11.54,h,.41,11.72,.47,.68,beam,wood)
		end
		block("Jamb",s*5.5,2.87,.5,.75,5.74,1.45,oak,wood)
		for _,h in {1.8,5.68} do
			block("Band",s*5.58,h,.53,1.45,.49,1.91,brass)
			block("Edge",s*5.58,h+.18,.53,1.47,.08,1.94,edge)
		end
	end
	for i=0,16 do
		local a = i*pi/16
		local x,y = 5.65*cos(a),5.72+5.65*sin(a)
		block("Arch",x,y,.45,1.19,1.27,1.29,i%2==0 and beam or "794031",wood,R(0,0,a))
		block("InnerArch",x-.48*cos(a),y-.48*sin(a),.44,.27,1.1,1.47,oak,wood,R(0,0,a))
		block("UpperWall",x,(16+y)/2,0,1.19,16-y,.65,cream)
	end
	block("KeyStone",0,11.05,.68,1.7,1.7,1.43,oak,wood)
	block("Crest",0,10.75,1.46,1.45,1.45,.23,brass,smooth,R(0,0,pi/4))
	block("Gem",0,10.75,1.61,.91,.91,.2,teal,smooth,R(0,0,pi/4))
	library(-12,0,.36,5)
	glass(11.9,6.43,.44)
	ivy(-8.14,10.95,1.97,10)
	ivy(7.21,10.57,1.18,10)
	ivy(14.86,11.16,1.14,8)
	lamp(-6.34,6.54,2.56,1.06)
	drum("LampCord",-6.34,11.14,2.56,4.38,.074,dark)

	-- Main counter, usable area ±4.45. Surface height 3.10.
	group("Reception",T(0,0,-10))
	block("Body",0,1.28,0,15.1,2.56,3.3,beam,wood)
	for n=-7,7 do
		block("Carving",n,1.36,1.66,.94,2.62,.12,n%2==0 and oak or "94452D",wood)
	end
	block("Foot",0,.23,0,15.8,.46,3.72,dark,wood)
	block("Molding",0,2.5,0,15.74,.35,3.69,dark,wood)
	for n=-2,2 do
		block("Top",0,2.87,n*.76,16,.46,.751,({"B76341","AF5836","AA5533","B8633A","A95332"})[n+3],wood)
	end
	for _,s in {-1,1} do
		for _,xx in {5.88,7.63} do
			block("Corner",s*xx,2.87,0,.51,.53,3.91,brass)
			block("Brace",s*xx,2.34,1.84,.5,1.02,.2,brass)
			ball("Stud",s*xx,2.16,1.94,.22,.22,.1,edge)
		end
	end
	for i=1,2 do
		base=T(5.14-i*.13,3.1+(i-1)*.56,-10.07)*R(0,i==1 and -.18 or .13,0)
		local col=i==1 and "912445" or teal
		for _,h in {.055,.506} do
			block("Cover",0,h,0,1.97,.105,1.45,col,cloth)
		end
		block("Pages",0,.28,0,1.82,.38,1.34,cream,wood)
		block("Spine",0,.28,.66,1.94,.47,.22,col,cloth)
		for _,s in {-1,1} do
			block("Embossing",s*.67,.28,.697,.145,.55,.21,brass)
		end
	end
	base=T(0,0,-10)
	lamp(6.32,3.1,-.91,1.02)

	-- Side walls, camera turns right towards the green felt workbench.
	group("PlankFloor",CFrame.identity)
	for i=-13,12 do
		local p=block("Boards",0,-.25,i*1.52,36,.5,1.52,i%2==0 and "B67042" or "BA7646",wood)
		p.CanQuery=true
		p.CanCollide=true
	end
	for _,s in {-1,1} do
		group(s==1 and "Workshop" or "Observatory",T(17.65*s,0,0)*R(0,-s*pi/2,0))
		block("Wall",0,8,0,38,16,.91,s==1 and cream or "453C64")
		for i=-3,3 do
			block("Timber",5.5*i+2.75,8,.54,.52,16,.84,beam,wood)
		end
		for _,h in {.36,2.32,9.37,14.53} do
			block("Timber",0,h,.52,38,.51,.73,beam,wood)
		end
		for i=-15,15 do
			block("Panel",1.17*i,1.29,.53,1.14,1.91,.47,s==1 and "965033" or "553350",wood)
		end
		if s==1 then
			glass(0,5.42,.64)
			library(-6.07,0,.94,4)
			library(11.98,0,.95,4)
			ivy(-3.17,8.48,2.18,7)
			ivy(4.29,8.85,1.28,9)
			drum("ScrollHolder",-8.95,1.41,3.8,2.82,.81,beam,wood)
			drum("Rim",-8.95,2.79,3.8,.26,.88,brass)
			for i=-1,1 do
				drum("Chart",-8.95+i*.47,3.18,3.8,2.44+i*.27,.21,cream,wood,R(0,0,pi/2+i*.14))
			end
			block("Crate",8.84,1.56,3,3.12,3.12,3.12,oak,wood)
			for _,h in {.24,2.91} do
				block("Strap",8.84,h,3,3.28,.34,3.33,beam,wood)
				for _,xx in {7.49,10.19} do
					block("Brass",xx,h,4.59,.48,.41,.27,brass)
				end
			end
			lamp(8.76,3.12,3.5,1.2)
		else
			for _,k in {-1,1} do
				glass(5.5*k,5.6,.59)
				library(11.03*k,0,.72,4)
				lamp(7.98*k,5.96,2.61,1.12)
				drum("Chain",7.98*k,11.67,2.61,6.45,.063,brass)
			end
		end
	end
	group("Workbench",T(10,0,0)*R(0,-pi/2,0))
	for _,i in {-1,1} do
		for _,j in {-1,1} do
			block("Leg",7.4*i,1.3,4.42*j,.78,2.6,.78,beam,wood)
			block("Ferrule",7.4*i,.42,4.42*j,.86,.46,.86,brass)
		end
	end
	block("Frame",0,2.33,0,15.78,.6,9.79,beam,wood)
	for n=1,10 do
		block("Top",0,2.76,n-5.5,16,.4,.99,n%2==0 and "AD5D3C" or "B7673D",wood)
	end
	-- Felt y=3 with a fine gilded border.
	block("Felt",0,2.98,1.275,14.3,.04,6.25,"107678",cloth)
	for _,i in {-1,1} do
		block("Thread",6.99*i,3.008,1.275,.065,.016,5.41,edge)
		block("Thread",0,3.008,1.275+2.962*i,13.46,.016,.065,edge)
		for _,j in {-1,1} do
			block("Stitch",6.86*i,3.008,1.275+2.83*j,.41,.016,.072,edge,smooth,R(0,i*j*pi/4,0))
			block("Star",6.62*i,3.009,1.275+2.61*j,.21,.019,.21,brass,smooth,R(0,pi/4,0))
		end
	end

	-- Village beyond the threshold, with a distant citadel on the horizon.
	group("Village",CFrame.identity)
	block("Meadow",0,-.39,-72,220,.53,110,"92C845")
	block("Road",2,-.25,-44,16,.49,47,"D3AC8E")
	for i=0,12 do
		for k=-2,2 do
			block("Paver",2+3.26*k+1.6*(i%2),-.068,-20.3-2.37*i,3.21,.17,2.3,
				({"EAD1B5","E2BD9E","F3D0B8"})[(i+k)%3+1])
		end
	end
	for i=1,4 do
		local s=i%2==0 and 1 or -1
		base=T(2+11.6*s,0,-28.3-4.9*i)*R(0,-.21*s,0)
		block("House",0,4.58,0,10,9.16,9,cream)
		for _,h in {.4,4.75,8.92} do
			block("Beam",0,h,0,10.43,.44,9.47,beam,wood)
		end
		for _,k in {-1,1} do
			block("Timber",4.81*k,4.6,4.5,.4,9.2,.53,beam,wood)
			for j=0,3 do
				block("Tile",k*(.79+j*1.54),13.1-1.19*j,0,2.22,.58,10.94,
					j%2==0 and "1598AD" or "2AB8B9",smooth,R(0,0,-k*.66))
			end
			block("Eave",3.04*k,11.27,5.52,7.99,.53,.44,beam,wood,R(0,0,-k*.66))
			for _,y in {2.86,6.97} do
				block("Pane",k*2.88,y,4.62,2.21,2.66,.22,beam)
				for _,u in {-1,1} do
					block("Lit",k*2.88+u*.44,y,4.76,.7,2.06,.1,"FFD466",glow)
				end
			end
		end
		for j=1,7 do
			block("Gable",0,8.87+j*.64,0,10.79-1.37*j,.71,9,cream)
		end
		block("Door",0,2.03,4.64,2.66,4.06,.57,oak,wood)
		block("Beam",0,9.11,4.55,.47,8.52,.38,beam,wood)
	end
	base=CFrame.identity
	for i=1,6 do
		local x,z=2+(i%2*2-1)*(7+i*.56),-19-i*5.25
		block("Trunk",x,4,z,.78,8,.92,oak,wood)
		for j=-1,1 do
			block("Crown",x+1.51*j,8.42-math.abs(j)*1.59,z+j,3.06,3.35,3.81,
				({"619922","B8DC40","87BC2E"})[j+2],smooth,R(.07,j*.24,-.09))
		end
		block("Planter",x,1,z,3.4,2,3.44,oak,wood)
		block("Hedge",x,2.62,z,3.1,1.44,3.03,"80B33E")
	end
	for i=-4,4 do
		local height=5+1.5*cos(i)
		block("Cliff",6+i*5,height/2,-61,5.7,height,12,"948999")
		block("Grass",6+i*5,height,-61,6,1.33,12.41,"A7D950")
	end
	for i=-1,1 do
		local x,h=6+i*3.13,14-2*math.abs(i)
		drum("Tower",x,h-5,-59,10,1.72,cream)
		for j=1,5 do
			drum("Spire",x,h+j*.75,-59,.8,2.5-j*.42,"2386AA")
		end
		drum("Finial",x,h+4.92,-59,2.61,.091,brass)
		block("Pennant",x+.92,h+5.73,-59,1.76,.97,.16,teal)
		for _,side in {-1,1} do
			block("Window",x+.65*side,h-1.06,-57.38,.49,1.44,.22,dark)
		end
	end
end
