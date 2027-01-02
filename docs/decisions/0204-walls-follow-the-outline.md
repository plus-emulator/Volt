# Walls follow the outline of the room

Accepted on 1 January 2027.

A wall used to stand behind the first floor tile of every row and every column. In a room with stairs or several platforms, walls then hung below the stairs and behind platforms that have none in the official client.

We now follow the official rule. We walk once around the floor, starting at its first corner, and note each straight side. A side that lies inside the room belongs to an inlet. When the sides of an inlet turn inward more than once in a row, none of them gets a wall. Floor that is not joined to the first corner gets no wall either.

The top of the walls follows the official rule as well: the highest floor, but at most 20, plus 3.6. A fixed wall height counts twice, because the official client adds it to the floor and to the wall. Wall furniture hangs from the same top. A wall whose floor is higher than its top is not drawn.

The official client miscounts the edges of some scattered floors, because it forgets a column or a row while it reads the plan. We count them correctly. None of the 41 room layouts of PlusEMU is affected.
