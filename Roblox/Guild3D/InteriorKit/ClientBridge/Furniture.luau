-- Insert in the repair function after setup and before the progress bar.
-- Both kits are already parented to worldFX. Use the existing list/tween loop.
-- Replace kit.model.Parent=nil and the two timed kit reparenting statements.
local function addInterior(bundle, incoming)
    for _,part in bundle.model:GetChildren() do
        if not part:IsA("BasePart") then continue end
        local name = part.Name
        if name == "Bag" or name == "Parcel" then
            part.Transparency = 1
            continue
        end
        local at
        if name == "Counter" then
            at = incoming and 8.86 or 2.45
        elseif name == "Bench" then
            at = incoming and 9.16 or 2.10
        elseif name == "Rack" then
            at = incoming and 9.52 or 1.65
        elseif name:match("^Bin%d+$") then
            local number = tonumber(name:sub(4)) or 1
            at = incoming and (9.94 + number * 0.045) or (0.75 + number * 0.045)
        elseif name == "West" or name == "Entry" then
            at = incoming and 10.36 or 1.26
        elseif name == "Wear" then
            at = 0.12
        elseif name == "Ceiling" or name == "Light" then
            at = incoming and 11.84 or 0.40
        else
            at = incoming and 11.02 or 0.61
        end
        table.insert(list, {part,at,part.CFrame,part.Transparency,incoming})
        if incoming then part.Transparency = 1 end
    end
end
addInterior(oldK,false)
addInterior(kit,true)
